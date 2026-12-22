
import { useCallback, useEffect, useState } from "react";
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

  const loadComments = useCallback(async () => {
    if (!taskId) {
      setLoading(false);
      return;
    }

    try {
      const result = await getTaskComments(taskId, token);
      setComments(result.data || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [taskId, token]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const handleAddComment = useCallback(async (event) => {
    event.preventDefault();

    if (!commentText.trim()) return;

    setSaving(true);
    setError("");

    try {
      await addTaskComment(taskId, commentText, token);
      setCommentText("");
      await loadComments();
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }, [taskId, commentText, token, loadComments]);

  const handleEditComment = useCallback(async (commentId) => {
    if (!editText.trim()) return;

    setSaving(true);
    setError("");

    try {
      await updateTaskComment(commentId, editText, token);
      setEditingId(null);
      setEditText("");
      await loadComments();
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }, [editText, token, loadComments]);

  const handleDeleteComment = useCallback(async (commentId) => {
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
  }, [token, loadComments]);

  const isCommentOwner = useCallback((comment) => {
    const commentUserId = comment.userId?._id || comment.userId;
    return String(commentUserId) === String(user?._id);
  }, [user?._id]);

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
