import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

const listeners = new Set();

export function refreshNotebooks() {
  listeners.forEach((listener) => listener());
}

export function useNotebooks() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    let latest = 0;
    const load = () => {
      const request = ++latest;
      setError(false);
      base44.entities.Notebook.list({ sort: "-updated_date", limit: 50 })
        .then((page) => {
          if (alive && request === latest) setItems(page.items || []);
        })
        .catch(() => {
          // Keep whatever already loaded: a failed request is not an empty account.
          if (alive && request === latest) setError(true);
        });
    };
    load();
    listeners.add(load);
    return () => {
      alive = false;
      listeners.delete(load);
    };
  }, []);

  return { notebooks: items, error, retry: refreshNotebooks };
}