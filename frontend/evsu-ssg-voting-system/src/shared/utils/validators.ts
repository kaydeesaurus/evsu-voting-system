export function required(value: string | null | undefined): string | null {
  if (!value || value.trim() === "") return "Field is required";
  return null;
}

export function minLength(value: string, length: number): string | null {
  if (value.length < length) return `Must be at least ${length} characters`;
  return null;
}

export function maxLength(value: string, length: number): string | null {
  if (value.length > length) return `Must be at most ${length} characters`;
  return null;
}

export function isAfter(start: Date, end: Date): string | null {
  if (start >= end) return "Start date must be before end date";
  return null;
}