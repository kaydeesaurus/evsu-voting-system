import { Menu, Button, ActionIcon } from "@mantine/core";
import type { ReactNode } from "react";
import { IconDots } from "@tabler/icons-react";

export interface MenuItem {
  label: string;
  color?: string; // optional color
  onClick: () => void;
  icon?: ReactNode; // optional icon
}

interface CustomMenuProps {
  buttonLabel?: ReactNode; // optional, default is IconDots
  items: MenuItem[];
  width?: number | string; // optional menu width
  shadow?: "xs" | "sm" | "md" | "lg" | "xl"; // optional shadow
  withArrow?: boolean; // optional arrow
  color?: string; // button background color
}

export default function CustomMenu({
  buttonLabel,
  items,
  width = 200,
  shadow = "sm",
  withArrow = true,
  color = "#800000",
}: CustomMenuProps) {
  return (
    <Menu
      width={width}
      shadow={shadow}
      withArrow={withArrow}
      position="bottom-start" // <-- left-aligned dropdown
    >
      <Menu.Target>
        {buttonLabel ? (
          <Button style={{ backgroundColor: color, color: "#fff" }}>
            {buttonLabel}
          </Button>
        ) : (
          <ActionIcon style={{ backgroundColor: color, color: "#fff" }}>
            <IconDots size={20} />
          </ActionIcon>
        )}
      </Menu.Target>

      <Menu.Dropdown>
        {items.map((item, index) => (
          <Menu.Item
            key={index}
            onClick={item.onClick}
            color={item.color}
            {...(item.icon ? { icon: item.icon } : {})}
          >
            {item.label}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}