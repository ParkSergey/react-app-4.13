import Button from '../buttons/Buttons';
import styles from './DeleteModal.module.css';

function DeleteModal({ isOpen, onClose, onConfirm, deleting, deleteError }) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className={styles.overlay}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
      >
        <h2 id="delete-modal-title" className={styles.title}>
          Delete article?
        </h2>
        <p className={styles.message}>
       Вы точно хотите удалить эту статью.  Её нельзя будет вернуть.
        </p>
        {deleteError && (
          <p className={styles.error} role="alert">
            {deleteError}
          </p>
        )}
        <div className={styles.actions}>
          <Button
            onClick={onClose}
            disabled={deleting}
            type="button"
            variant="outline"
            className={styles.cancelButton}
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={deleting}
            type="button"
            variant=""
            className={styles.confirmButton}
          >
            Confirm
          </Button>
        </div>
      </div>
    </div>
  );
}

export default DeleteModal;
