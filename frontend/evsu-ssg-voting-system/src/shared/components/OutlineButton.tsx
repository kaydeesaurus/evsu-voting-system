import { Button } from "@mantine/core"
import { type ReactNode } from "react"

interface OutlineButtonProps {
  text: string | ReactNode
  icon?: ReactNode
  onClick?: () => void
  color?: string
  disabled?: boolean
}

export default function OutlineButton({
  text,
  icon,
  onClick,
  color = "#2563EB",
  disabled = false,
}: OutlineButtonProps) {
  return (
    <Button
    leftSection={icon}
      variant="outline"
      onClick={onClick}
      disabled={disabled}
      style={{
        borderColor: color,
        color: color,
        backgroundColor: "transparent",
        borderRadius: "999px",
      }}
    >
      {text}
    </Button>
  )
}