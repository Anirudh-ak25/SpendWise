import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function AlertBanner({ notification, onDismiss }) {
  if (!notification) return null;

  const isSuccess = notification.type === 'success';

  return (
    <div
      className={`alert ${isSuccess ? 'alert-success' : 'alert-error'}`}
      role={isSuccess ? 'status' : 'alert'}
    >
      <div className="alert-content">
        {isSuccess ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
        <span>{notification.message}</span>
      </div>
      <button
        type="button"
        className="alert-close"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        <X size={16} />
      </button>
    </div>
  );
}
