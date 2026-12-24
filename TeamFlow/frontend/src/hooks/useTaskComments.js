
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
  const [adding, setAdding] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteCommentId, setDeleteCommentId] = useState(null);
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
    setDeleteCommentId(null);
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

    setAdding(true);
    setError("");

    try {
      await addTaskComment(taskId, cleanComment, token);
      setCommentText("");
      await loadComments();
    } catch (error) {
      setError(error.message);
    } finally {
      setAdding(false);
    }
  }

  async function handleEditComment(commentId) {
    const cleanComment = editText.trim();

    if (!cleanComment) return;

    setUpdating(true);
    setError("");

    try {
      await updateTaskComment(commentId, cleanComment, token);
      setEditingId(null);
      setEditText("");
      await loadComments();
    } catch (error) {
      setError(error.message);
    } finally {
      setUpdating(false);
    }
  }

  async function handleDeleteComment() {
    if (!deleteCommentId) return;

    setDeleting(true);
    setError("");

    try {
      await deleteTaskComment(deleteCommentId, token);
      setDeleteCommentId(null);
      await loadComments();
    } catch (error) {
      setError(error.message);
    } finally {
      setDeleting(false);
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
    adding,
    updating,
    deleting,
    deleteCommentId,
    setDeleteCommentId,
    error,
    handleAddComment,
    handleEditComment,
    handleDeleteComment,
    isAdmin: user?.role === "Admin",
    isCommentOwner
  };
}
