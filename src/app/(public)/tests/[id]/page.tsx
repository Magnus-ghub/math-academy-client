import { redirect } from "next/navigation";

// Test tafsilotlari sahifasi hali yo'q — bo'sh sahifa indekslanib
// qolmasligi uchun testlar ro'yxatiga yo'naltiriladi.
export default function TestDetailPage() {
  redirect("/tests");
}
