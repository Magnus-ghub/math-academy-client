"use client";

import { useRef } from "react";
import { MotionConfig, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

// Butun landing uchun: foydalanuvchi OS'da "harakatni kamaytirish"ni yoqqan
// bo'lsa, framer-motion transform animatsiyalarini o'chiradi (faqat opacity qoladi)
export function LandingMotion({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

// Bo'lim kontenti scroll bilan bog'langan 3D effekt bilan "yig'ilib" keladi:
// pastdan qiya (rotateX), kichraygan va shaffof holatda chiqib, scroll qilgan
// sari to'g'rilanadi. Yuqoriga qaytilsa teskari ishlaydi.
// <section>ning o'zini emas, ichidagi container'ni o'raydi — aks holda
// globals.css'dagi navbatma-navbat fon qoidasi (section:nth-of-type) buziladi.
// Diqqat: MotionConfig reducedMotion style'dagi motion value'larga ta'sir
// qilmaydi, shuning uchun useReducedMotion alohida tekshiriladi.
export default function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  // Element yuqori cheti ekranning 95% dan 60% gacha ko'tarilguncha animatsiya davom etadi
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "start 0.6"] });
  // delay — bir qatordagi kartalar ketma-ket kelishi uchun progress boshini suradi
  const start = Math.min(delay * 2, 0.4);
  const progress = useTransform(scrollYProgress, [start, 1], [0, 1]);
  const rotateX = useTransform(progress, [0, 1], [22, 0]);
  const y = useTransform(progress, [0, 1], [100, 0]);
  const scale = useTransform(progress, [0, 1], [0.9, 1]);
  const opacity = useTransform(progress, [0, 0.6], [0, 1]);

  if (reduceMotion) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ rotateX, y, scale, opacity, transformPerspective: 1200, transformOrigin: "50% 0%" }}
    >
      {children}
    </motion.div>
  );
}

// Hero: pastga scroll qilinganda kontent orqaga og'ib, kichrayib so'nadi
export function HeroDepth({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [0, 14]);
  const y = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.88]);
  const opacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.2]);

  if (reduceMotion) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ rotateX, y, scale, opacity, transformPerspective: 1200, transformOrigin: "50% 100%" }}
    >
      {children}
    </motion.div>
  );
}
