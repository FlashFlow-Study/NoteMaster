import { useCallback, useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";

export function useNotebookData(notebookId) {
  const [notebook, setNotebook] = useState(null);
  const [sources, setSources] = useState([]);
  const [messages, setMessages] = useState([]);
  const [notes, setNotes] = useState([]);
  const [artifacts, setArtifacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  // Bumped by every reload and whenever the notebook changes or the hook unmounts, so a
  // response that arrives after that point is stale and must not touch state.
  const generation = useRef(0);
  const [error, setError] = useState(null);
  const requestIdRef = useRef(0);

  const currentNotebookId = useRef(notebookId);
  currentNotebookId.current = notebookId;

  const reloadSources = useCallback(async () => {
    const request = generation.current;
    const page = await base44.entities.Source.filter(
      { notebook_id: notebookId },
      { sort: "created_date", limit: 60 },
    );
    if (currentNotebookId.current !== notebookId) return;
    setSources(page.items || []);
  }, [notebookId]);

  const reload = useCallback(async () => {
    const request = ++generation.current;
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setNotFound(false);
    setError(null);
    setNotebook(null);
    setSources([]);
    setMessages([]);
    setNotes([]);
    setArtifacts([]);

    try {
      const [nb, srcPage, msgPage, notePage, artPage] = await Promise.all([
        base44.entities.Notebook.get(notebookId),
        base44.entities.Source.filter({ notebook_id: notebookId }, { sort: "created_date", limit: 60 }),
        base44.entities.Message.filter({ notebook_id: notebookId }, { sort: "created_date", limit: 200 }),
        base44.entities.Note.filter({ notebook_id: notebookId }, { sort: "-created_date", limit: 60 }),
        base44.entities.Artifact.filter({ notebook_id: notebookId }, { sort: "-created_date", limit: 40 }),
      ]);
      if (request !== generation.current) return;
      if (requestId !== requestIdRef.current) return;
      if (!nb) {
        setNotFound(true);
        return;
      }
      setNotebook(nb);
      setSources(srcPage.items || []);
      setMessages(msgPage.items || []);
      setNotes(notePage.items || []);
      setArtifacts(artPage.items || []);
    } catch (error) {
      if (request !== generation.current) return;
      if (error?.status === 404) setNotFound(true);
      else throw error;
    } finally {
      if (request === generation.current) setLoading(false);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      if ((err?.status ?? err?.statusCode) === 404) {
        setNotFound(true);
      } else {
        setError(err || new Error("Could not load notebook."));
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [notebookId]);

  useEffect(() => {
    reload();
    return () => {
      generation.current += 1;
      requestIdRef.current += 1;
    };
  }, [reload]);

  return {
    notebook,
    sources,
    messages,
    notes,
    artifacts,
    loading,
    notFound,
    error,
    reload,
    reloadSources,
    setMessages,
    setNotes,
    setArtifacts,
  };
}