import React from 'react';
import { CheckCircle, AlertTriangle, XCircle, Info } from 'lucide-react';
import { useMail } from '../../context/MailContext';

export default function Toast() {
  const { toast } = useMail();

  if (!toast) return null;

  const icons = {
    success: <CheckCircle size={18} />,
    warning: <AlertTriangle size={18} />,
    error: <XCircle size={18} />,
    info: <Info size={18} />
  };

  return (
    <div className={`toast toast-${toast.type || 'info'}`}>
      {icons[toast.type] || icons.info}
      <span>{toast.message}</span>
    </div>
  );
}
