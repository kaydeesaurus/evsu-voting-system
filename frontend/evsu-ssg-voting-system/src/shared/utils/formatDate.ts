/** Same convention as admin ElectionsList */
export function formatDate(date: string | Date): string {
  return new Date(date).toDateString();
}

export function formatDateRange(
  start: string | Date,
  end: string | Date
): string {
  return `${formatDate(start)} — ${formatDate(end)}`;
}
