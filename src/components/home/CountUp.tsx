"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";

// "50K+" kabi qiymatning son qismini 0 dan sanab chiqadi, qo'shimchasi ("K+") saqlanadi.
// Server render'da yakuniy qiymat chiqadi — JS yuklanmasa ham, SEO uchun ham to'g'ri matn.
export default function CountUp({ value, duration = 1.4 }: { value: string; duration?: number }) {
  const match = value.match(/^(\d+(?:\.\d+)?)(.*)$/);
  const target = match ? Number(match[1]) : 0;
  const suffix = match ? match[2] : "";
  const isNumeric = match !== null;

  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduceMotion = useReducedMotion();
  const [current, setCurrent] = useState(target);

  useEffect(() => {
    if (!isNumeric || !inView || reduceMotion) return;
    const controls = animate(0, target, {
      duration,
      ease: "easeOut",
      onUpdate: (v) => setCurrent(v),
    });
    return () => controls.stop();
  }, [isNumeric, inView, reduceMotion, target, duration]);

  if (!match) return <span>{value}</span>;

  const decimals = match[1].includes(".") ? match[1].split(".")[1].length : 0;
  return (
    <span ref={ref} className="tabular-nums">
      {decimals ? current.toFixed(decimals) : Math.round(current).toLocaleString("ru-RU")}
      {suffix}
    </span>
  );
}
