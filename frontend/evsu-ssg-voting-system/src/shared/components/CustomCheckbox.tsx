import { Checkbox } from "@mantine/core";
import type { CheckboxProps } from "@mantine/core";

interface CustomCheckboxProps extends CheckboxProps {
  accentColor?: string;
}

export default function CustomCheckbox({
  accentColor = "#800000",
  color,
  ...props
}: CustomCheckboxProps) {
  return (
    <Checkbox
      {...props}
      color={color ?? accentColor}
      styles={{
        root: {
          padding: "10px 4px",
        },
        label: {
          fontFamily: "'DM Sans', sans-serif",
          fontSize: "15px",
          lineHeight: 1.5,
          color: "#374151",
        },
        body: {
          alignItems: "flex-start",
        },
        ...props.styles,
      }}
    />
  );
}
