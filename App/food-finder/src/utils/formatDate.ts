// Code généré avec l'aide de ChatGPT (IA)
const MS_PER_MINUTE = 60 * 1000;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
const DAYS_BEFORE_ABSOLUTE_DATE = 7;

// "Just now", "5 min ago", "3 h ago", "Yesterday", "4 days ago", puis une vraie date
export function formatRelativeDate(
  isoDate: string,
  now: Date = new Date(),
): string {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const minutes = Math.floor((now.getTime() - date.getTime()) / MS_PER_MINUTE);

  if (minutes < 1) return "Just now";
  if (minutes < MINUTES_PER_HOUR) return `${minutes} min ago`;

  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  if (hours < HOURS_PER_DAY) return `${hours} h ago`;

  const days = Math.floor(hours / HOURS_PER_DAY);
  if (days === 1) return "Yesterday";
  if (days < DAYS_BEFORE_ABSOLUTE_DATE) return `${days} days ago`;

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
