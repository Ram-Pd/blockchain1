import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';

/**
 * Toast Notification Component
 * @param {Object} props
 * @param {'success' | 'error' | 'info' | 'warning'} props.type - Toast type
 * @param {string} props.message - Toast message
 * @param {Function} props.onClose - Close handler
 */
const Toast = ({ type = 'info', message, onClose }) => {
  const typeConfig = {
    success: {
      icon: CheckCircle,
      bgColor: 'bg-green-600',
    },
    error: {
      icon: XCircle,
      bgColor: 'bg-red-600',
    },
    warning: {
      icon: AlertCircle,
      bgColor: 'bg-yellow-600',
    },
    info: {
      icon: AlertCircle,
      bgColor: 'bg-forest-green',
    },
  };

  const config = typeConfig[type] || typeConfig.info;
  const Icon = config.icon;

  return (
    <div className={`toast ${config.bgColor} flex items-start gap-3 max-w-md`}>
      <Icon size={20} className="flex-shrink-0 mt-0.5" />
      <p className="flex-grow text-sm">{message}</p>
      {onClose && (
        <button
          onClick={onClose}
          className="flex-shrink-0 hover:opacity-80 transition-opacity"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
};

/**
 * Toast Container for managing multiple toasts
 */
export const ToastContainer = ({ toasts, removeToast }) => {
  return (
    <div className="fixed bottom-6 right-6 z-[9999] space-y-3">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          type={toast.type}
          message={toast.message}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>
  );
};

export default Toast;
