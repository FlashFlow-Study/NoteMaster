import { useCallback, useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";

const listeners = new Set();

export function refreshNotebooks() {
  listeners.forEach((listener) => listener());
}

export function useNotebooksState() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);
  const loadRef = useRef(null);

  useEffect(() => {
    let alive = true;
    let requestId = 0;
    const load = () => {
      const id = ++requestId;
      setError(null);
      base44.entities.Notebook.list({ sort: "-updated_date", limit: 50 })
        .then((page) => {
          if (alive && id === requestId) {
            setItems(page.items || []);
            setError(null);
          }
        })
        .catch((caught) => {
          if (alive && id === requestId) setError(caught || true);
        });
    };
    loadRef.current = load;
    load();
    listeners.add(load);
    return () => {
      alive = false;
      listeners.delete(load);
      loadRef.current = null;
    };
  }, []);

  const retry = useCallback(() => {
    if (loadRef.current) loadRef.current();
  }, []);

  return { items, error, retry };
}

export function useNotebooks() {
  return useNotebooksState().items;
}