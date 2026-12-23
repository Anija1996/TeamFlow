
import { useCallback, useEffect, useRef, useState } from "react";
import {
  getTaskComments,
  addTaskComment,
  updateTaskComment,
  deleteTaskComment
} from "../services/taskCommentService";

export default function useTaskComments(taskId, token, user) {
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const requestIdRef = useRef(0);

  const loadComments = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!taskId) {
      setComments([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await getTaskComments(taskId, token);

      if (requestId === requestIdRef.current) {
        setComments(result.data || []);
      }
    } catch (error) {
      if (requestId === requestIdRef.current) {
        setError(error.message);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [taskId, token]);

  useEffect(() => {
    setComments([]);
    setCommentText("");
    setEditingId(null);
    setEditText("");
    setError("");

    loadComments();

    return () => {
      requestIdRef.current++;
    };
  }, [loadComments]);

  async function handleAddComment(event) {
    event.preventDefault();

    const cleanComment = commentText.trim();

    if (!cleanComment) return;

    setSaving(true);
    setError("");

    try {
      await addTaskComment(taskId, cleanComment, token);
      setCommentText("");
      await loadComments();
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleEditComment(commentId) {
    const cleanComment = editText.trim();

    if (!cleanComment) return;

    setSaving(true);
    setError("");

    try {
      await updateTaskComment(commentId, cleanComment, token);
      setEditingId(null);
      setEditText("");
      await loadComments();
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteComment(commentId) {
    if (!window.confirm("Are you sure you want to delete this comment?")) {
      return;
    }

    setError("");

    try {
      await deleteTaskComment(commentId, token);
      await loadComments();
    } catch (error) {
      setError(error.message);
    }
  }

  function isCommentOwner(comment) {
    const commentUserId = comment.userId?._id || comment.userId;
    return String(commentUserId) === String(user?._id);
  }

  return {
    comments,
    commentText,
    setCommentText,
    editingId,
    setEditingId,
    editText,
    setEditText,
    loading,
    saving,
    error,
    handleAddComment,
    handleEditComment,
    handleDeleteComment,
    isAdmin: user?.role === "Admin",
    isCommentOwner
  };
}
