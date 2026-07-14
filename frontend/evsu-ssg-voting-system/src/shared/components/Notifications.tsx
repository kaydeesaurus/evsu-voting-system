import { notifications } from "@mantine/notifications";
import {
  IconCheck,
  IconX,
  IconInfoCircle,
  IconAlertTriangle,
} from "@tabler/icons-react";
import { extractApiMessage } from "../utils/extractApiMessage";

/** Global toast anchor: upper-right, below the app header */
const TOAST_POSITION = "top-right" as const;

export function notifySuccess(title: string, message: string) {
  notifications.show({
    title,
    message,
    position: TOAST_POSITION,
    color: "green",
    icon: <IconCheck size={18} />,
    autoClose: 4000,
  });
}

export function notifyError(title: string, message: string, autoClose = 5000) {
  notifications.show({
    title,
    message,
    position: TOAST_POSITION,
    color: "red",
    icon: <IconX size={18} />,
    autoClose,
  });
}

export function notifyInfo(title: string, message: string) {
  notifications.show({
    title,
    message,
    position: TOAST_POSITION,
    color: "blue",
    icon: <IconInfoCircle size={18} />,
    autoClose: 3000,
  });
}

export function notifyWarning(title: string, message: string) {
  notifications.show({
    title,
    message,
    position: TOAST_POSITION,
    color: "orange",
    icon: <IconAlertTriangle size={18} />,
    autoClose: 4500,
  });
}

export function notifyApiError(
  err: unknown,
  title: string,
  fallback?: string,
  autoClose?: number
) {
  notifyError(title, extractApiMessage(err, fallback), autoClose);
}
