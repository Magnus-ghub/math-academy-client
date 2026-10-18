// AI promptiga qo'shiladigan mavzu bo'limi: AI har bir savolga mavjud
// ro'yxatdan mavzu tanlaydi, mos mavzu bo'lmasa yangisini taklif qiladi.
// Natijani admin TopicReviewPanel'da tasdiqlaydi.

export interface PromptTopic {
  id: string;
  section: string;
  name: string;
}

export function buildTopicPromptSection(topics: PromptTopic[]): string {
  const list = topics.length
    ? topics.map((t) => `${t.id} | ${t.section} | ${t.name}`).join("\n")
    : "(ro'yxat hozircha bo'sh — har bir savol uchun newTopic taklif qiling)";

  return `

MAVZU (har bir savolga SHART):
- Har bir savol uchun quyidagi ro'yxatdan eng mos mavzuni tanlab, uning ID sini "topicId" ga yozing.
- Ro'yxatda mos mavzu bo'lmasa: "topicId": null va "newTopic": {"section": "Bo'lim", "name": "Mavzu"} yozing.
- Yangi mavzu nomi qisqa va umumiy bo'lsin (masalan "Logarifmik tenglamalar"), savolning o'ziga xos tafsilotini yozmang. Bo'lim — kattaroq bo'lim (masalan "Algebra", "Geometriya").
- Bir xil yangi mavzuga tegishli savollarda nomni AYNAN bir xil yozing.
- Ro'yxatda yo'q ID ni o'ylab topmang.

MAVZULAR RO'YXATI (ID | Bo'lim | Mavzu):
${list}`;
}
