"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

// Landing bo'limlari orasidagi 3D o'tish. Scroll odatiy (tepaga), lekin:
//  - kirayotgan bo'lim noutbuk qopqog'i kabi "ochiladi": pastdan chiqayotganda
//    yuqori cheti orqaga qiya turadi va header ostiga yetganda tekislanadi;
//  - chiqayotgan bo'lim pastki cheti ekran pastiga yetgach joyida qoladi va
//    chuqurlikka ketadi (kichrayadi, orqaga og'adi, xiralashadi) — yangi bo'lim
//    uning ustiga chiqib keladi.
// Hammasi scroll holatining sof funksiyasi, yuqoriga scroll qilinsa teskari ishlaydi.
//
// Wrapper qo'shilmaydi: to'g'ridan-to'g'ri DOM'dagi <section>lar bilan
// ishlaydi, shuning uchun return null qilgan bo'limlar hisobga kirmaydi.
// Birinchi bo'lim "ochilmaydi", oxirgisi chuqurlikka ketmaydi (keyin footer).
const OPEN_DEG = 30; // kirayotgan bo'limning boshlang'ich qiyaligi
const LEAVE_SCALE = 0.1; // chiqayotgan bo'lim qanchaga kichrayadi
const LEAVE_DEG = 8;
const LEAVE_OPACITY = 0.65;
const RADIUS = 40;

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);
const easeOut = (v: number) => 1 - (1 - v) ** 3;

export default function ScrollStage({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const root = ref.current;
    if (!root || reduceMotion) return;

    let sections: HTMLElement[] = [];
    let tops: number[] = [];
    let heights: number[] = [];
    let headerH = 0;
    let frame = 0;

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const y = window.scrollY;
      const span = Math.max(vh - headerH, 1); // bitta o'tish uchun scroll masofasi

      sections.forEach((s, i) => {
        const t = tops[i] - y; // bo'limning transformsiz (layout) holatdagi ekran tepasi
        const h = heights[i];
        const enter = i === 0 ? 1 : clamp01((vh - t) / span);
        const leave = i === sections.length - 1 ? 0 : clamp01((vh - (t + h)) / span);

        let transform = "";
        let origin = "";
        let opacity = "";
        let radius = "";
        let shadow = "";

        if (enter < 1) {
          // Ochilish: lo'la (hinge) — bo'limning ekranda ko'rinib turgan qismining pastki cheti
          // Chiziqli — ochilish butun o'tish davomida ko'rinib tursin
          const k = 1 - enter;
          transform = `perspective(1400px) rotateX(${OPEN_DEG * k}deg) scale(${1 - 0.06 * k})`;
          origin = `50% ${Math.max(vh - t, 0)}px`;
          radius = `${RADIUS * k}px ${RADIUS * k}px 0 0`;
          shadow = `0 -30px 60px -20px rgba(0,0,0,${0.35 * k})`;
        } else if (leave > 0 && leave < 1) {
          // Chuqurlikka ketish: pastki chetini ekran pastida ushlab, ko'rinadigan qism atrofida
          const d = vh - (t + h);
          const k = easeOut(leave);
          transform = `perspective(1400px) translateY(${d}px) rotateX(${LEAVE_DEG * k}deg) scale(${1 - LEAVE_SCALE * k})`;
          origin = `50% ${h - span / 2}px`;
          opacity = String(1 - LEAVE_OPACITY * k);
          radius = `${RADIUS * k}px`;
        }

        s.style.transform = transform;
        s.style.transformOrigin = origin;
        s.style.opacity = opacity;
        s.style.borderRadius = radius;
        s.style.boxShadow = shadow;
        // To'liq chiqib ketgan bo'lim joyiga (ekran tepasidan yuqoriga) qaytadi va yashiriladi
        s.style.visibility = leave >= 1 ? "hidden" : "";
      });
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const measure = () => {
      const rootTop = root.getBoundingClientRect().top + window.scrollY;
      // offsetTop/offsetHeight transform'dan ta'sirlanmaydi — layout qiymatlari kerak
      tops = sections.map((s) => rootTop + s.offsetTop);
      heights = sections.map((s) => s.offsetHeight);
      headerH = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
      schedule();
    };

    // Apollo ma'lumoti/rasmlar kelgach bo'lim balandligi o'zgaradi — qayta o'lchaymiz
    const resizeObserver = new ResizeObserver(measure);

    // Bo'limlar paydo bo'lganda/yo'qolganda (return null) ro'yxatni yangilaymiz
    const collect = () => {
      sections = Array.from(root.children).filter((el): el is HTMLElement => el.tagName === "SECTION");
      // Keyingi bo'lim oldingisining ustidan chiqib kelishi kerak
      sections.forEach((s, i) => (s.style.zIndex = String(i + 1)));
      resizeObserver.disconnect();
      sections.forEach((s) => resizeObserver.observe(s));
      measure();
    };
    const mutationObserver = new MutationObserver(collect);
    mutationObserver.observe(root, { childList: true });

    collect();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      sections.forEach((s) => {
        s.style.transform = "";
        s.style.transformOrigin = "";
        s.style.opacity = "";
        s.style.borderRadius = "";
        s.style.boxShadow = "";
        s.style.visibility = "";
        s.style.zIndex = "";
      });
    };
  }, [reduceMotion]);

  return (
    <div ref={ref} className="landing-sections relative">
      {children}
    </div>
  );
}
