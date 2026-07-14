import { Navigate } from "react-router-dom";
import type { JSX } from "react/jsx-dev-runtime";

import { isFaceEnrolled, isProgramConfirmed } from "../features/voter/constants";
import NotifyAndRedirect from "./NotifyAndRedirect";

interface Props {
  children: JSX.Element;
  roleRequired?: "admin" | "voter";
  requireProgramConfirmed?: boolean;
  requireFaceEnrolled?: boolean;
}

export default function ProtectedRoute({
  children,
  roleRequired,
  requireProgramConfirmed = false,
  requireFaceEnrolled = false,
}: Props) {
  const token = localStorage.getItem("access_token");
  const role = localStorage.getItem("role");

  if (!token || !role) {
    return (
      <NotifyAndRedirect
        to="/"
        title="Not authorized"
        message="If you got this by mistake, contact the IT department."
        variant="warning"
      />
    );
  }

  if (roleRequired && role !== roleRequired) {
    return (
      <NotifyAndRedirect
        to="/"
        title="Access denied"
        message="You do not have permission to access this page."
        variant="warning"
      />
    );
  }

  if (
    roleRequired === "voter" &&
    requireProgramConfirmed &&
    !isProgramConfirmed()
  ) {
    return <Navigate to="/voter/confirm-program" replace />;
  }

  if (
    roleRequired === "voter" &&
    requireFaceEnrolled &&
    !isFaceEnrolled()
  ) {
    return <Navigate to="/voter/enroll-face" replace />;
  }

  return children;
}
