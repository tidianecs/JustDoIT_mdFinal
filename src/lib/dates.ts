// turn a date into a "YYYY-MM-DD" key, in the phone's local time
export function toDayKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// key of today
export function todayKey(): string {
  return toDayKey(new Date());
}