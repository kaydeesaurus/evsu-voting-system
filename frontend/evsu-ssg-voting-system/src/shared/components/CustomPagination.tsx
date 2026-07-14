import { Pagination } from "@mantine/core";

interface CustomPaginationProps {
  value: number; // current page
  total: number;
  onChange: (page: number) => void;
  color?: string; // optional, default maroon
  siblings?: number; // number of siblings (Mantine default 1)
  boundaries?: number; // number of boundaries (Mantine default 1)
  size?: "xs" | "sm" | "md" | "lg" | "xl"; // Mantine size
}

export default function CustomPagination({
  value,
  total,
  onChange,
  color = "#800000", // maroon
  siblings = 1,
  boundaries = 1,
  size = "md",
}: CustomPaginationProps) {
  return (
    <Pagination
      value={value}       // <-- use `value` instead of `page`
      total={total}
      onChange={onChange}
      color={color}
      siblings={siblings}
      boundaries={boundaries}
      size={size}
      withEdges
      withControls
    />
  );
}