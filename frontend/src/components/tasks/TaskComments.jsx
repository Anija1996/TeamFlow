import { useEffect, useState } from "react";
import useAuth from "../../hooks/useAuth";
import {
  getTaskComments,
  addTaskComment,
  updateTaskComment,
  deleteTaskComment
} from "../../services/taskCommentService";

function TaskComments({ taskId }) {
  const { token, user } = useAuth();

  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadComments = async () => {
    try {
      const result = await getTaskComments(taskId, token);
      setComments(result.data || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComments();
  }, [taskId, token]);

  const handleAddComment = async (event) => {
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
  };

  const handleEditComment = async (commentId) => {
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
  };

  const handleDeleteComment = async (commentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    setError("");

    try {
      await deleteTaskComment(commentId, token);
      await loadComments();
    } catch (error) {
      setError(error.message);
    }
  };

  const isAdmin = user?.role === "Admin";

  const isCommentOwner = (comment) => {
    const commentUserId =
      comment.userId?._id || comment.userId;

    return commentUserId === user?._id;
  };

  if (loading) {
    return <p className="text-muted">Loading comments...</p>;
  }

  return (
    <div className="card p-3 mt-4">
      <h5 className="mb-3">Task Comments</h5>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {!isAdmin && (
        <form onSubmit={handleAddComment} className="mb-4">
          <textarea
            className="form-control mb-2"
            rows="3"
            placeholder="Write a comment..."
            value={commentText}
            onChange={(event) => setCommentText(event.target.value)}
            required
          />

          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving || !commentText.trim()}
          >
            {saving ? "Submitting..." : "Add Comment"}
          </button>
        </form>
      )}

      {comments.length === 0 ? (
        <p className="text-muted mb-0">No comments yet.</p>
      ) : (
        <div>
          {comments.map((comment) => (
            <div
              key={comment._id}
              className="border-bottom py-3"
            >
              <div className="d-flex justify-content-between flex-wrap gap-2">
                <strong>
                  {comment.userId?.name || "User"}
                </strong>

                <small className="text-muted">
                  {new Date(comment.createdAt).toLocaleString("en-IN")}
                </small>
              </div>

              {editingId === comment._id ? (
                <div className="mt-2">
                  <textarea
                    className="form-control mb-2"
                    rows="3"
                    value={editText}
                    onChange={(event) => setEditText(event.target.value)}
                  />

                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => handleEditComment(comment._id)}
                      disabled={saving || !editText.trim()}
                    >
                      Save
                    </button>

                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => {
                        setEditingId(null);
                        setEditText("");
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="mt-2 mb-2">{comment.comment}</p>

                  {!isAdmin && isCommentOwner(comment) && (
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-sm btn-outline-info"
                        onClick={() => {
                          setEditingId(comment._id);
                          setEditText(comment.comment);
                        }}
                      >
                        Edit
                      </button>

                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDeleteComment(comment._id)}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TaskComments;