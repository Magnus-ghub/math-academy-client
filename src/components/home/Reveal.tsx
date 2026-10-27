"use client";

import { MotionConfig, motion } from "framer-motion";

// Butun landing uchun: foydalanuvchi OS'da "harakatni kamaytirish"ni yoqqan
// bo'lsa, framer-motion transform animatsiyalarini o'chiradi (faqat opacity qoladi)
export function LandingMotion({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

// Bo'lim kontenti sahifa ochilganda bir marta yumshoq paydo bo'ladi
// (bo'limlar orasidagi 3D o'tish ScrollStage'da).
// <section>ning o'zini emas, ichidagi container'ni o'raydi — aks holda
// globals.css'dagi navbatma-navbat fon qoidasi (section:nth-of-type) buziladi.
export default function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}
