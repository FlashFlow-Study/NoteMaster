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

  // Tracks the newest load so a slower, older batch cannot overwrite it.
  const latestRequest = useRef({ notebookId: null, id: 0 });
  const currentNotebookId = useRef(notebookId);
  currentNotebookId.current = notebookId;

  const beginRequest = useCallback(() => {
    const request = { notebookId, id: latestRequest.current.id + 1 };
    latestRequest.current = request;
    return request;
  }, [notebookId]);

  const isLatestRequest = useCallback((request) => latestRequest.current.id === request.id, []);

  const reloadSources = useCallback(async () => {
    const page = await base44.entities.Source.filter(
      { notebook_id: notebookId },
      { sort: "created_date", limit: 60 },
    );
    if (currentNotebookId.current !== notebookId) return;
    setSources(page.items || []);
  }, [notebookId]);

  const reload = useCallback(async () => {
    const request = beginRequest();
    setNotFound(false);
    setLoading(true);
    try {
      const [nb, srcPage, msgPage, notePage, artPage] = await Promise.all([
        base44.entities.Notebook.get(notebookId),
        base44.entities.Source.filter({ notebook_id: notebookId }, { sort: "created_date", limit: 60 }),
        base44.entities.Message.filter({ notebook_id: notebookId }, { sort: "created_date", limit: 200 }),
        base44.entities.Note.filter({ notebook_id: notebookId }, { sort: "-created_date", limit: 60 }),
        base44.entities.Artifact.filter({ notebook_id: notebookId }, { sort: "-created_date", limit: 40 }),
      ]);
      if (!isLatestRequest(request)) return;
      setNotebook(nb);
      setSources(srcPage.items || []);
      setMessages(msgPage.items || []);
      setNotes(notePage.items || []);
      setArtifacts(artPage.items || []);
    } catch (error) {
      if (!isLatestRequest(request)) return;
      if (error?.status === 404) setNotFound(true);
      else throw error;
    } finally {
      if (isLatestRequest(request)) setLoading(false);
    }
  }, [notebookId, beginRequest, isLatestRequest]);

  useEffect(() => {
    reload();
  }, [reload]);

  return {
    notebook,
    sources,
    messages,
    notes,
    artifacts,
    loading,
    notFound,
    reloadSources,
    setMessages,
    setNotes,
    setArtifacts,
  };
}