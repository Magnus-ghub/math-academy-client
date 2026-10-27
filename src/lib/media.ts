// lib/utils.ts ComputeEngine'ni import qiladi — landing bundle'iga og'ir kod
// tushmasligi uchun rasm yo'li yordamchisi alohida faylda turadi.
export const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace("/graphql", "") ?? "http://localhost:4000";

// Backend "/uploads/..." kabi nisbiy yo'l qaytaradi — to'liq URL'ga aylantiramiz
export const imgSrc = (path?: string | null) => {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${API_BASE}${path}`;
};
