
export function formatDisplayDate(date) {
  return date
    ? new Date(date).toLocaleDateString("en-IN")
    : "-";
}

export function formatDisplayDateTime(date) {
  return new Date(date).toLocaleString("en-IN");
}

export function formatDateInput(date) {
  return date
    ? new Date(date).toISOString().slice(0, 10)
    : "";
}
