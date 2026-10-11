import { redirect } from "next/navigation";

// Eski test yechish sahifasi — urinish tekshiruvisiz va javobsiz savollarga
// 0 (A variant) yuborardi. Testlar endi /exam va /sat orqali ishlanadi.
export default function LegacyTakeTestPage() {
  redirect("/dashboard/tests");
}
