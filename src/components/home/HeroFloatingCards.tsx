"use client";

import { useQuery } from "@apollo/client/react";
import { motion } from "framer-motion";
import { ClipboardCheck, Flame } from "lucide-react";
import { GET_PUBLIC_TESTS } from "@/lib/graphql/test";
import CountUp from "./CountUp";

// Kitob atrofida suzib turgan kartalar — faqat real ma'lumot (ochiq testlar
// soni va ularga jami urinishlar). TestTypesSection ham shu queryni ishlatadi,
// Apollo cache tufayli qo'shimcha so'rov ketmaydi.
// TODO: backend'da getPublicTestCounts paydo bo'lgach, butun ro'yxat o'rniga shuni olish.
export default function HeroFloatingCards() {
  const { data } = useQuery<{ getPublicTests: { totalAttempts: number }[] }>(GET_PUBLIC_TESTS);
  const tests = data?.getPublicTests;
  if (!tests?.length) return null;

  const attempts = tests.reduce((sum, t) => sum + (t.totalAttempts ?? 0), 0);

  return (
    <>
      <FloatingCard className="top-[22%] -left-14" delay={0}>
        <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <ClipboardCheck className="w-4.5 h-4.5 text-primary" />
        </div>
        <div>
          <p className="text-base font-black leading-none">
            <CountUp value={String(tests.length)} />
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">ochiq test</p>
        </div>
      </FloatingCard>

      {attempts > 0 && (
        <FloatingCard className="bottom-[28%] -right-12" delay={1.2}>
          <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
            <Flame className="w-4.5 h-4.5 text-accent" />
          </div>
          <div>
            <p className="text-base font-black leading-none">
              <CountUp value={String(attempts)} />
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">marta yechilgan</p>
          </div>
        </FloatingCard>
      )}
    </>
  );
}

function FloatingCard({
  children,
  className,
  delay,
}: {
  children: React.ReactNode;
  className: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
      transition={{
        opacity: { duration: 0.4 },
        scale: { duration: 0.4 },
        y: { duration: 4, repeat: Infinity, ease: "easeInOut", delay },
      }}
      className={`absolute z-20 hidden md:flex items-center gap-2.5 rounded-2xl border border-border bg-background/90 backdrop-blur px-3.5 py-2.5 shadow-xl ${className}`}
    >
      {children}
    </motion.div>
  );
}
