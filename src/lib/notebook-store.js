import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

const listeners = new Set();
const SOURCE_COUNT_CONCURRENCY = 6;

export function refreshNotebooks() {
  listeners.forEach((listener) => listener());
}

async function fillSourceCounts(notebooks, onUpdate, isCurrent) {
  const indexes = [];
  notebooks.forEach((notebook, index) => {
    if (notebook.sourceCountPending) indexes.push(index);
  });

  let cursor = 0;
  const worker = async () => {
    while (isCurrent()) {
      const position = cursor;
      cursor += 1;
      if (position >= indexes.length) return;

      const index = indexes[position];
      const notebook = notebooks[index];
      let updated = { ...notebook, sourceCountPending: false };
      try {
        const sourceCount = await base44.entities.Source.count({ notebook_id: notebook.id });
        updated = { ...notebook, sourceCount, sourceCountPending: false };
      } catch (error) {
        console.warn("Could not count sources for notebook", notebook.id, error);
      }
      if (!isCurrent()) return;
      onUpdate(index, updated);
    }
  };

  const workers = Math.min(SOURCE_COUNT_CONCURRENCY, indexes.length);
  if (workers === 0) return;
  await Promise.all(Array.from({ length: workers }, () => worker()));
}

export function useNotebooks({ withSourceCounts: includeSourceCounts = false } = {}) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);

  const retry = useCallback(() => setRevision((current) => current + 1), []);

  useEffect(() => {
    let alive = true;
    let request = 0;

    const load = () => {
      const current = ++request;
      const isCurrent = () => alive && current === request;
      setLoading(true);
      setError(null);
      base44.entities.Notebook.list({ sort: "-updated_date", limit: 50 })
        .then((page) => {
          if (!isCurrent()) return;
          const notebooks = (page.items || []).map((notebook) =>
            includeSourceCounts && !notebook.description?.trim()
              ? { ...notebook, sourceCountPending: true }
              : notebook,
          );
          setItems(notebooks);
          setLoading(false);
          if (!includeSourceCounts) return;
          return fillSourceCounts(
            notebooks,
            (index, notebook) => {
              setItems((existing) => {
                if (!isCurrent() || !existing || existing[index]?.id !== notebook.id) return existing;
                const next = existing.slice();
                next[index] = notebook;
                return next;
              });
            },
            isCurrent,
          );
        })
        .catch((loadError) => {
          if (isCurrent()) {
            setError(loadError);
            setLoading(false);
          }
        });
    };

    load();
    listeners.add(load);
    return () => {
      alive = false;
      listeners.delete(load);
    };
  }, [revision, includeSourceCounts]);

  return { items, error, loading, retry };
}
