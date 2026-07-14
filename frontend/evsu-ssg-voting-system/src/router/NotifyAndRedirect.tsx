import { useEffect, useRef } from "react";
import { Navigate } from "react-router-dom";
import { notifyError, notifyWarning } from "../shared/components/Notifications";

interface NotifyAndRedirectProps {
  to: string;
  title: string;
  message: string;
  variant?: "error" | "warning";
}

export default function NotifyAndRedirect({
  to,
  title,
  message,
  variant = "warning",
}: NotifyAndRedirectProps) {
  const notified = useRef(false);

  useEffect(() => {
    if (notified.current) return;
    notified.current = true;
    if (variant === "error") {
      notifyError(title, message);
    } else {
      notifyWarning(title, message);
    }
  }, [title, message, variant]);

  return <Navigate to={to} replace />;
}
