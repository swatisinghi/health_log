/** Local calendar date as YYYY-MM-DD (avoids UTC drift from toISOString). */
export function formatLocalDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseLocalDate(ymd: string): Date {
  const [y, m, day] = ymd.split("-").map(Number);
  return new Date(y, m - 1, day);
}

export function addDays(ymd: string, delta: number): string {
  const d = parseLocalDate(ymd);
  d.setDate(d.getDate() + delta);
  return formatLocalDate(d);
}

/** Inclusive range of YYYY-MM-DD strings from start to end. */
export function eachDayInRange(startYmd: string, endYmd: string): string[] {
  const out: string[] = [];
  let cur = startYmd;
  const end = parseLocalDate(endYmd).getTime();
  while (parseLocalDate(cur).getTime() <= end) {
    out.push(cur);
    cur = addDays(cur, 1);
  }
  return out;
}

export function startOfMonth(ymd: string): string {
  const d = parseLocalDate(ymd);
  return formatLocalDate(new Date(d.getFullYear(), d.getMonth(), 1));
}

export function formatDisplayDate(d: Date): string {
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
