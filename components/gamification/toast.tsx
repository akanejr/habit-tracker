"use client";

import { useEffect, useState } from "react";

export type ToastType = "xp" | "achievement" | "streak";

export type ToastData = {
  id: string;
  type: ToastType;
  title: string;
  message: string;
  icon?: string;
  xpAmount?: number;
};

type ToastProps = {
  toast: ToastData;
  onClose: (id: string) => void;
};

export function Toast({ toast, onClose }: ToastProps) {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    // Animate in
    setTimeout(() => setVisible(true), 10);

    // Auto-close after 3 seconds
    const timer = setTimeout(() => {
      setExiting(true);
      setTimeout(() => onClose(toast.id), 300);
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast.id, onClose]);

  const getIcon = () => {
    if (toast.icon) return toast.icon;
    switch (toast.type) {
      case "xp": return "✨";
      case "achievement": return "🏆";
      case "streak": return "🔥";
    }
  };

  return (
    <div 
      className={`bloom-toast ${visible ? "bloom-toast-visible" : ""} ${exiting ? "bloom-toast-exiting" : ""}`}
      role="alert"
    >
      <div className="bloom-toast-icon">{getIcon()}</div>
      <div className="bloom-toast-content">
        <div className="bloom-toast-title">{toast.title}</div>
        <div className="bloom-toast-message">{toast.message}</div>
      </div>
      {toast.xpAmount && (
        <div className="bloom-toast-xp">+{toast.xpAmount} XP</div>
      )}
    </div>
  );
}

type ToastContainerProps = {
  toasts: ToastData[];
  onClose: (id: string) => void;
};

export function ToastContainer({ toasts, onClose }: ToastContainerProps) {
  return (
    <div className="bloom-toast-container">
      {toasts.map(toast => (
        <Toast key={toast.id} toast={toast} onClose={onClose} />
      ))}
    </div>
  );
}
