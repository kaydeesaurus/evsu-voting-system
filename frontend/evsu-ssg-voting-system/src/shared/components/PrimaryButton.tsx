import { Button } from "@mantine/core"
import { type ReactNode } from "react"

interface PrimaryButtonProps {
  text: string | ReactNode
  icon?: ReactNode
  onClick?: () => void
  color?: string
  disabled?: boolean
  type?: "button" | "submit"
}

export default function PrimaryButton({
  text,
  icon,
  onClick,
  color = "#2563EB",
  disabled = false,
  type = "button",
}: PrimaryButtonProps) {
  return (
    <Button
    type={type}
    leftSection={icon}
    onClick={onClick}
    disabled={disabled}
    style={{
      backgroundColor: color,
      color: "#fff",
      borderRadius: "999px",
    }}
  >
    {text}
  </Button>
  )
}