import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

export function useNotebookData(notebookId) {
  const [notebook, setNotebook] = useState(null);
  const [sources, setSources] = useState([]);
  const [messages, setMessages] = useState([]);
  const [notes, setNotes] = useState([]);
  const [artifacts, setArtifacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(null);

  const reloadSources = useCallback(async () => {
    const page = await base44.entities.Source.filter(
      { notebook_id: notebookId },
      { sort: "created_date", limit: 60 },
    );
    setSources(page.items || []);
  }, [notebookId]);

  const reload = useCallback(async () => {
    try {
      const [nb, srcPage, msgPage, notePage, artPage] = await Promise.all([
        base44.entities.Notebook.get(notebookId),
        base44.entities.Source.filter({ notebook_id: notebookId }, { sort: "created_date", limit: 60 }),
        base44.entities.Message.filter({ notebook_id: notebookId }, { sort: "created_date", limit: 200 }),
        base44.entities.Note.filter({ notebook_id: notebookId }, { sort: "-created_date", limit: 60 }),
        base44.entities.Artifact.filter({ notebook_id: notebookId }, { sort: "-created_date", limit: 40 }),
      ]);
      setNotebook(nb);
      setSources(srcPage.items || []);
      setMessages(msgPage.items || []);
      setNotes(notePage.items || []);
      setArtifacts(artPage.items || []);
    } catch (error) {
      if (error?.status === 404) setNotFound(true);
      // A transient API, auth or network failure must not leave the workspace
      // without a notebook to render: keep the error instead of rethrowing,
      // so the route can show a recoverable error state rather than crash.
      else setError(error);
    }
  }, [notebookId]);

  useEffect(() => {
    reload().finally(() => setLoading(false));
  }, [reload]);

  // Retry entry point for the error state: re-enters the loading phase and
  // clears the previous failure so a successful reload renders the notebook.
  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    reload().finally(() => setLoading(false));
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
    retry,
    reloadSources,
    setMessages,
    setNotes,
    setArtifacts,
  };
}