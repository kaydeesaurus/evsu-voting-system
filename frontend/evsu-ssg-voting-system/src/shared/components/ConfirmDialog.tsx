import { Modal, Text, Group, Button } from "@mantine/core";
import styles from "./ConfirmDialog.module.css";

interface ConfirmDialogProps {
  opened: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmColor?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const pillRadius = "999px";

export default function ConfirmDialog({
  opened,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  confirmColor = "#800000",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      opened={opened}
      onClose={onCancel}
      title={title}
      centered
      size="sm"
      radius="xl"
      withCloseButton={!loading}
      closeOnClickOutside={!loading}
      closeOnEscape={!loading}
      overlayProps={{ backgroundOpacity: 0.45, blur: 2 }}
      classNames={{
        content: styles.content,
        header: styles.header,
        title: styles.title,
        body: styles.body,
        close: styles.close,
      }}
      styles={{
        content: {
          borderRadius: 20,
          border: "1px solid #e5e7eb",
          boxShadow: "0 8px 28px rgba(0, 0, 0, 0.12)",
        },
        title: {
          textAlign: "left",
          width: "100%",
        },
        header: {
          justifyContent: "space-between",
        },
      }}
    >
      <Text className={styles.message}>{message}</Text>
      <Group className={styles.actions} grow gap="sm">
        <Button
          variant="default"
          onClick={onCancel}
          disabled={loading}
          className={styles.cancelBtn}
          radius={pillRadius}
          styles={{
            root: {
              borderRadius: pillRadius,
              height: 44,
              fontFamily: '"DM Sans", sans-serif',
              fontWeight: 600,
              border: "1.5px solid #e5e7eb",
              backgroundColor: "#ffffff",
              color: "#374151",
            },
          }}
        >
          {cancelLabel}
        </Button>
        <Button
          onClick={onConfirm}
          loading={loading}
          radius={pillRadius}
          className={styles.confirmBtn}
          styles={{
            root: {
              borderRadius: pillRadius,
              height: 44,
              fontFamily: '"DM Sans", sans-serif',
              fontWeight: 600,
              backgroundColor: confirmColor,
              color: "#fff",
              border: "none",
            },
          }}
        >
          {confirmLabel}
        </Button>
      </Group>
    </Modal>
  );
}
