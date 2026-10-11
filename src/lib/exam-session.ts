// Imtihon jarayonini (javoblar, taymer tugash vaqti va h.k.) localStorage'da
// saqlab turadi — sahifa yangilansa yoki brauzer yopilib qayta ochilsa,
// talaba javoblari yo'qolmaydi va taymer noldan boshlanmaydi.

const PREFIX = "exam-session:";
// Tugash vaqtidan shuncha o'tgan eski sessiyalar tozalab tashlanadi.
const STALE_AFTER_MS = 24 * 60 * 60 * 1000;

export interface ExamSessionBase {
  startedAt: number;
  // Joriy taymerning tugash vaqti (ms). Taymer yo'q yoki SAT tanaffusida — null.
  deadline: number | null;
}

export function examSessionKey(userId: string, testId: string, isRetake: boolean): string {
  return `${PREFIX}${userId}:${testId}${isRetake ? ":retake" : ""}`;
}

export function loadExamSession<T extends ExamSessionBase>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function saveExamSession<T extends ExamSessionBase>(key: string, session: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(session));
  } catch {
    // localStorage to'lgan yoki bloklangan — imtihon baribir davom etadi
  }
}

export function clearExamSession(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {}
}

export function pruneStaleExamSessions(): void {
  try {
    const now = Date.now();
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (!key?.startsWith(PREFIX)) continue;
      const s = loadExamSession(key);
      const ref = s?.deadline ?? s?.startedAt ?? 0;
      if (now - ref > STALE_AFTER_MS) localStorage.removeItem(key);
    }
  } catch {}
}
