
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

function getCalendarDate(date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);

  const dateParts = {};

  parts.forEach(({ type, value }) => {
    if (type !== "literal") {
      dateParts[type] = value;
    }
  });

  return `${dateParts.year}-${dateParts.month}-${dateParts.day}`;
}

export function isDateOverdue(date) {
  if (!date) return false;

  const deadline = new Date(date);

  if (Number.isNaN(deadline.getTime())) return false;

  return getCalendarDate(deadline) < getCalendarDate(new Date());
}
