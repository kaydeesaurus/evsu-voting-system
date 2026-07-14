import { Modal } from "@mantine/core";
import type { ReactNode } from "react";
import '@mantine/core/styles.css';

interface CustomModalProps {
  opened: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
}

export default function CustomModal({
  opened,
  onClose,
  title,
  children,
  size = "md",
}: CustomModalProps) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      size={size}
      centered
      title={
        <div style={{ textAlign: "center", width: "100%" }}>
          {title}
        </div>
      }
      styles={{
        header: {
          justifyContent: "center",
        },
        title: {
          width: "100%",
          textAlign: "center",
          fontWeight: 600,
        },
      }}
    >
      {children}
    </Modal>
  );
}