// Guruh muddati — kurs tugaydigan aniq sana (endDate). Sana Toshkent vaqti
// bilan o'sha kunning oxirigacha (23:59) amal qiladi. Eski guruhlarda sana
// o'rniga faqat durationMonths bo'lishi mumkin — admin ularga sana belgilashi kerak.

const TZ = "Asia/Tashkent";
const DAY_MS = 24 * 60 * 60 * 1000;

// Tugashiga shuncha kun yoki undan kam qolganda admin ogohlantiriladi
export const GROUP_EXPIRY_ALERT_DAYS = 7;

// "2026-12-31" → "2026-12-31T23:59:59+05:00" (backend'ga yuboriladigan ISO)
export function endOfDayIso(dateInput: string): string {
  return `${dateInput}T23:59:59+05:00`;
}

// ISO sana yoki timestamp → <input type="date"> qiymati ("YYYY-MM-DD"), Toshkent vaqtida
export function toDateInputValue(date: string | number): string {
  return new Date(date).toLocaleDateString("en-CA", { timeZone: TZ });
}

// "31.12.2026"
export function formatDate(iso: string): string {
  return new Date(iso)
    .toLocaleDateString("en-GB", {
      timeZone: TZ,
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
    .replace(/\//g, ".");
}

export type GroupEndStatus =
  | { kind: "no-date" } // eski guruh — tugash sanasi belgilanmagan
  | { kind: "ok"; daysLeft: number }
  | { kind: "soon"; daysLeft: number } // 0 = bugun tugaydi
  | { kind: "ended" };

// Kalendar kunlari bo'yicha (Toshkent vaqtida) qancha kun qolganini hisoblaydi
export function getGroupEndStatus(
  group: { endDate?: string | null },
  now: number,
): GroupEndStatus {
  if (!group.endDate) return { kind: "no-date" };
  if (new Date(group.endDate).getTime() <= now) return { kind: "ended" };
  const daysLeft = Math.round(
    (Date.parse(toDateInputValue(group.endDate)) - Date.parse(toDateInputValue(now))) / DAY_MS,
  );
  return daysLeft <= GROUP_EXPIRY_ALERT_DAYS ? { kind: "soon", daysLeft } : { kind: "ok", daysLeft };
}

export function describeGroupEndStatus(status: GroupEndStatus): string {
  switch (status.kind) {
    case "no-date":
      return "Tugash sanasi belgilanmagan";
    case "ended":
      return "Muddati tugagan";
    case "soon":
      return status.daysLeft === 0 ? "Bugun tugaydi" : `${status.daysLeft} kun qoldi`;
    case "ok":
      return `${status.daysLeft} kun qoldi`;
  }
}

export function needsAttention(status: GroupEndStatus): boolean {
  return status.kind !== "ok";
}

export function formatGroupDuration(group: {
  durationMonths?: number | null;
  endDate?: string | null;
}): string {
  if (group.endDate) return `${formatDate(group.endDate)} gacha`;
  if (group.durationMonths) return `${group.durationMonths} oy (sana belgilanmagan)`;
  return "—";
}
