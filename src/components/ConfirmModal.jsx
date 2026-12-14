
import { createPortal } from 'react-dom';

export default function ConfirmModal({
  open,
  title = 'Please confirm',
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  danger = false
}) {
  if (!open) return null;

  return createPortal(
    <div className="modal-overlay confirm-overlay">
      <div
        className="user-modal confirm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="confirm-title">{title}</h2>
            <p>{message}</p>
          </div>
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="cancel-btn"
            onClick={onCancel}
          >
            {cancelText}
          </button>

          <button
            type="button"
            className={danger ? 'delete-confirm-btn' : 'save-btn'}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
