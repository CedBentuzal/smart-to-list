// SMALL DATE HELPERS
// Dates are saved as 'YYYY-MM-DD' in local time (not UTC),
// so "today" is always the user's own today.

export function toDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayKey() {
  return toDateKey(new Date());
}

// Today + n days, as 'YYYY-MM-DD'
export function addDaysKey(n) {
  const date = new Date();
  date.setDate(date.getDate() + n);
  return toDateKey(date);
}

// Whole days from today until the date (negative = overdue). null if there is no date.
export function daysUntil(dateKey) {
  if (!dateKey) return null;
  const [y, m, d] = dateKey.split('-').map(Number);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((new Date(y, m - 1, d) - today) / 86400000);
}

// "due today", "due tomorrow", "due in 3 days", "overdue by 2 days"
export function dueText(dateKey) {
  const days = daysUntil(dateKey);
  if (days === null) return '';
  if (days < 0) return `overdue by ${-days} day${days === -1 ? '' : 's'}`;
  if (days === 0) return 'due today';
  if (days === 1) return 'due tomorrow';
  return `due in ${days} days`;
}

export function formatDate(dateKey) {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTime(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function formatDateTime(iso) {
  return `${formatDate(toDateKey(new Date(iso)))}, ${formatTime(iso)}`;
}
