const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
};

export const formatDateTime = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${formatDate(date)} · ${date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit"
  })}`;
};

export const dayParts = (value) => {
  const date = new Date(value);
  return {
    day: date.getDate(),
    month: MONTHS[date.getMonth()]?.toUpperCase() || "",
    year: date.getFullYear()
  };
};

/** "in 3 days" / "2 weeks ago" — the phrasing students actually scan for. */
export const relativeTime = (value) => {
  const diff = new Date(value).getTime() - Date.now();
  const abs = Math.abs(diff);
  const day = 86400000;

  if (abs < 3600000) {
    const mins = Math.max(1, Math.round(abs / 60000));
    return diff > 0 ? `in ${mins}m` : `${mins}m ago`;
  }
  if (abs < day) {
    const hours = Math.round(abs / 3600000);
    return diff > 0 ? `in ${hours}h` : `${hours}h ago`;
  }
  if (abs < 7 * day) {
    const dd = Math.round(abs / day);
    return diff > 0 ? `in ${dd} day${dd > 1 ? "s" : ""}` : `${dd} day${dd > 1 ? "s" : ""} ago`;
  }
  if (abs < 30 * day) {
    const weeks = Math.round(abs / (7 * day));
    return diff > 0 ? `in ${weeks} week${weeks > 1 ? "s" : ""}` : `${weeks}w ago`;
  }
  return formatDate(value);
};

export const compactNumber = (value) => {
  const n = Number(value) || 0;
  if (n < 1000) return String(n);
  if (n < 1000000) return `${(n / 1000).toFixed(n % 1000 < 100 ? 0 : 1)}k`;
  return `${(n / 1000000).toFixed(1)}M`;
};

export const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "U";
