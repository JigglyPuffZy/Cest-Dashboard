import { AlertTriangle } from 'lucide-react';
import { ConfirmModal } from './ConfirmModal';

export const ConfirmDeleteModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Delete Item?",
  message = "This action cannot be undone.",
  itemName = "",
  confirmText = "Delete",
  cancelText = "Cancel",
  darkMode = false
}) => {
  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title={title}
      description={
        itemName ? (
          <>
            <p className="mb-3">{message}</p>
            <div
              className="p-3 rounded-xl border"
              style={{
                background: darkMode ? '#0b1b33' : '#f1f5f9',
                borderColor: darkMode ? '#1f3350' : '#dde5f0',
              }}
            >
              <p
                className="text-sm font-medium truncate"
                style={{ color: darkMode ? '#f1f5f9' : '#0b1b33' }}
              >
                &ldquo;{itemName}&rdquo;
              </p>
            </div>
          </>
        ) : (
          message
        )
      }
      confirmText={confirmText}
      cancelText={cancelText}
      variant="danger"
      darkMode={darkMode}
      icon={AlertTriangle}
    />
  );
};

export default ConfirmDeleteModal;
