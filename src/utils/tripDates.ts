const pad = (value: number) => String(value).padStart(2, '0');

/** Date → "2026-12-12" (theo giờ địa phương). */
export const toIsoDate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** "2026-12-12" → Date lúc 0 giờ (giờ địa phương). */
export function parseIsoDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/** Ngày cuối của chuyến đi (ngày đi + số ngày - 1). */
const tripEndDate = (startIso: string, dayCount: number) =>
  addDays(parseIsoDate(startIso), dayCount - 1);

/** Date → "12/11/2026". */
export const formatDMY = (date: Date) =>
  `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;

/** "12/11/2026" → Date; chữ không đúng dạng hoặc ngày không có thật (31/02) thì trả `null`. */
export function parseDMY(text: string): Date | null {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);
  const isReal =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;
  return isReal ? date : null;
}

/** "12 - 14 Thg 11, 2026" hoặc "30 Thg 11 - 2 Thg 12, 2026"; chuyến 1 ngày thì "12 Thg 11, 2026". */
export function formatTripRange(startIso: string, dayCount: number): string {
  const start = parseIsoDate(startIso);
  const end = tripEndDate(startIso, dayCount);
  const startText = `${start.getDate()} Thg ${start.getMonth() + 1}`;
  const endText = `${end.getDate()} Thg ${
    end.getMonth() + 1
  }, ${end.getFullYear()}`;
  if (dayCount <= 1) return endText;
  const isSameMonth =
    start.getMonth() === end.getMonth() &&
    start.getFullYear() === end.getFullYear();
  return isSameMonth
    ? `${start.getDate()} - ${endText}`
    : `${startText} - ${endText}`;
}

/** 3 → "3 ngày 2 đêm"; 1 → "1 ngày". */
export const formatDaysLabel = (dayCount: number) =>
  dayCount > 1 ? `${dayCount} ngày ${dayCount - 1} đêm` : '1 ngày';
