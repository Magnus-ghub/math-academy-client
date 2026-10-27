"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

// Landing bo'limlarini kitob sahifalari kabi varaqlaydi: bo'limning pastki
// cheti ekran pastiga yetgach, u joyida "ushlab" turiladi va scroll qilgan sari
// chap cheti (umurtqa) atrofida burilib ochiladi; tagida keyingi bo'lim
// allaqachon o'z joyida (header ostida) turadi. Hammasi scroll holatining sof
// funksiyasi — yuqoriga scroll qilinsa sahifa teskari yopiladi.
//
// Wrapper qo'shilmaydi: to'g'ridan-to'g'ri DOM'dagi <section>lar bilan
// ishlaydi, shuning uchun return null qilgan bo'limlar hisobga kirmaydi.
// Oxirgi bo'lim varaqlanmaydi — undan keyin footer oddiy scroll bilan keladi.
export default function BookPages({ children }: { children: React.ReactNode }) {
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
      const span = Math.max(vh - headerH, 1); // bitta sahifani varaqlash uchun scroll masofasi
      const perspective = Math.max(2000, root.clientWidth * 2.5);
      let prevProgress = 0;

      sections.forEach((s, i) => {
        const t = tops[i] - y; // bo'limning transformsiz (layout) holatdagi ekran tepasi
        const h = heights[i];
        const isLast = i === sections.length - 1;
        const d = vh - (t + h); // pastki chet ekran pastidan qancha yuqoriga o'tgan
        const p = isLast ? 0 : Math.min(Math.max(d / span, 0), 1);

        let transform = "";
        let origin = "";
        if (p > 0 && p < 1) {
          // O'zi varaqlanmoqda: pastki chetini ekran pastida ushlab, chap chet atrofida buramiz
          transform = `perspective(${perspective}px) translateY(${d}px) rotateY(${-90 * p}deg)`;
          origin = `0px ${h - span / 2}px`; // perspektiva markazi — ekrandagi ko'rinadigan qism o'rtasi
        } else if (prevProgress > 0 && prevProgress < 1) {
          // Oldingi sahifa varaqlanmoqda: bu sahifa tagida, header ostida tayyor turadi
          transform = `translateY(${headerH - t}px)`;
        }

        s.style.transform = transform;
        s.style.transformOrigin = origin;
        s.style.boxShadow = p > 0 && p < 1 ? `0 0 ${40 + 60 * p}px rgba(0,0,0,${0.15 + 0.25 * p})` : "";
        // To'liq varaqlangan sahifa joyiga (ekran tepasidan yuqoriga) qaytadi va yashiriladi
        s.style.visibility = p >= 1 ? "hidden" : "";
        prevProgress = p;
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
      // Oldingi sahifa keyingisining ustida turishi kerak
      sections.forEach((s, i) => (s.style.zIndex = String(sections.length - i)));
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
