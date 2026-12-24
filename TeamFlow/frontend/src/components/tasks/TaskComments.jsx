
import { formatDisplayDateTime } from "../../utils/dateUtils";

function TaskComments({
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
  isAdmin,
  isCommentOwner,
  onAdd,
  onEdit,
  onDelete
}) {
  if (loading) {
    return <p className="text-muted">Loading comments...</p>;
  }

  const handleAdd = (event) => {
    onAdd(event);
  };

  const handleEdit = (commentId) => {
    onEdit(commentId);
  };

  return (
    <div className="dashboard-panel shadow-lg p-4 p-md-5 mt-4">
      <h5 className="page-heading fw-bold fs-2 mb-3">Task Comments</h5>

      {error && <div className="alert alert-danger">{error}</div>}

      {!isAdmin && (
        <form onSubmit={handleAdd} className="mb-4">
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
            disabled={adding || !commentText.trim()}
          >
            {adding ? "Submitting..." : "Add Comment"}
          </button>
        </form>
      )}

      {comments.length === 0 ? (
        <p className="text-muted mb-0">No comments yet.</p>
      ) : (
        comments.map((comment) => (
          <div key={comment._id} className="border-bottom py-3">
            <div className="d-flex justify-content-between flex-wrap gap-2">
              <strong>{comment.userId?.name || "User"}</strong>

              <small className="text-muted">
                {formatDisplayDateTime(comment.createdAt)}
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
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => handleEdit(comment._id)}
                    disabled={updating || !editText.trim()}
                  >
                    {updating ? "Saving..." : "Save"}
                  </button>

                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    onClick={() => {
                      setEditingId(null);
                      setEditText("");
                    }}
                    disabled={updating}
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
                      type="button"
                      className="btn btn-sm btn-outline-info"
                      onClick={() => {
                        setEditingId(comment._id);
                        setEditText(comment.comment);
                      }}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => setDeleteCommentId(comment._id)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        ))
      )}

      {deleteCommentId && (
        <>
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            aria-labelledby="deleteCommentTitle"
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title" id="deleteCommentTitle">
                    Delete Comment?
                  </h5>

                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setDeleteCommentId(null)}
                    disabled={deleting}
                    aria-label="Close"
                  />
                </div>

                <div className="modal-body">
                  Are you sure you want to delete this comment?
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setDeleteCommentId(null)}
                    disabled={deleting}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={onDelete}
                    disabled={deleting}
                  >
                    {deleting ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-backdrop fade show"></div>
        </>
      )}
    </div>
  );
}

export default TaskComments;
