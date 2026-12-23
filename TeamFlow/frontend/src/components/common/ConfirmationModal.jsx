function ConfirmationModal({
  show,
  title,
  message,
  onConfirm,
  onCancel,
  loading = false,
  confirmText = "Confirm",
  loadingText = "Please wait...",
  confirmVariant = "danger"
}) {
      if (!show) return null;

        return (
        <>
          <div className="modal-backdrop fade show"></div>

          <div
            className="modal d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmationModalTitle"
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5
                    className="modal-title"
                    id="confirmationModalTitle"
                  >
                    {title}
                  </h5>

                  <button
                    type="button"
                    className="btn-close"
                    onClick={onCancel}
                    disabled={loading}
                    aria-label="Close"
                  ></button>
                </div>

                <div className="modal-body">
                  {message}
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={onCancel}
                    disabled={loading}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className={`btn btn-${confirmVariant}`}
                    onClick={onConfirm}
                    disabled={loading}
                  >
                    {loading ? loadingText : confirmText}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      );
    }

export default ConfirmationModal;
