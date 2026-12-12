import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

const listeners = new Set();

export function refreshNotebooks() {
  listeners.forEach((listener) => listener());
}

export function useNotebooks() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);

  const retry = useCallback(() => setRevision((current) => current + 1), []);

  useEffect(() => {
    let alive = true;
    const load = () => {
      setLoading(true);
      setError(null);
      base44.entities.Notebook.list({ sort: "-updated_date", limit: 50 })
        .then((page) => {
          if (alive) {
            setItems(page.items || []);
            setLoading(false);
          }
        })
        .catch((loadError) => {
          if (alive) {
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
  }, [revision]);

  return { items, error, loading, retry };
}