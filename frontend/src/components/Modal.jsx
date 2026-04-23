import { X } from 'lucide-react';

/**
 * Modal Component
 * @param {Object} props
 * @param {boolean} props.isOpen - Modal visibility state
 * @param {Function} props.onClose - Close handler
 * @param {string} props.title - Modal title
 * @param {React.ReactNode} props.children - Modal content
 * @param {string} props.className - Additional CSS classes
 */
const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  className = '',
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className={`modal ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-2xl text-forest-green">{title}</h2>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-forest-green transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="text-text-dark">{children}</div>
      </div>
    </div>
  );
};

/**
 * Transaction Pending Modal
 */
export const TransactionPendingModal = ({ txHash, onClose }) => {
  const explorerUrl = txHash && txHash !== 'pending'
    ? `https://mumbai.polygonscan.com/tx/${txHash}`
    : null;

  return (
    <Modal isOpen={!!txHash} onClose={onClose} title="Transaction Pending">
      <div className="text-center py-8">
        <div className="spinner mx-auto mb-6"></div>
        <p className="text-text-muted mb-4">
          Your transaction is being processed on the blockchain.
        </p>
        <p className="text-sm text-text-muted mb-6">
          This may take a few moments. Please do not close this window.
        </p>
        {explorerUrl && (
          <a
            href={explorerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-medium-green hover:underline text-sm inline-flex items-center gap-1"
          >
            View on PolygonScan →
          </a>
        )}
      </div>
    </Modal>
  );
};

/**
 * Confirmation Modal
 */
export const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDestructive = false,
}) => {
  const handleConfirm = async () => {
    await onConfirm();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <p className="mb-8">{message}</p>
      <div className="flex gap-4">
        <button
          onClick={onClose}
          className="btn-secondary flex-1"
        >
          {cancelText}
        </button>
        <button
          onClick={handleConfirm}
          className={`flex-1 ${
            isDestructive
              ? 'bg-red-600 hover:bg-red-700 text-white'
              : 'btn-primary'
          }`}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  );
};

export default Modal;
