"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles, XCircle } from "lucide-react";
import { MathText } from "@/components/MathText";
import { SAMPLE_QUESTIONS, type SampleQuestion } from "@/lib/landing/sample-questions";
import { cn } from "@/lib/utils";
import Reveal from "./Reveal";

const LETTERS = ["A", "B", "C", "D"];

export default function MiniTestSection() {
  const questions = SAMPLE_QUESTIONS;
  const [index, setIndex] = useState(0);
  // answers[i] — i-savolda tanlangan variant indeksi (javob berilmagan bo'lsa undefined)
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);

  const finished = index >= questions.length;
  const score = answers.filter((a, i) => a === questions[i]?.correctIndex).length;

  const restart = () => {
    setIndex(0);
    setAnswers([]);
  };

  return (
    <section id="mini-test" className="py-12 md:py-20">
      <Reveal className="container mx-auto px-4">
        <div className="text-center mb-8 md:mb-12">
          <span className="inline-flex items-center gap-1.5 bg-accent/10 text-accent text-xs font-semibold px-3 py-1.5 rounded-full mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Ro'yxatdan o'tmasdan
          </span>
          <h2 className="text-2xl md:text-4xl font-bold mb-2 md:mb-3">Bepul sinab ko'ring</h2>
          <p className="text-muted-foreground text-sm md:text-lg max-w-xl mx-auto">
            3 ta savolni yeching va platforma qanday ishlashini his qiling
          </p>
        </div>

        <div className="max-w-2xl mx-auto rounded-3xl border border-border bg-card shadow-sm p-5 md:p-8">
          {/* Progress */}
          <div className="flex items-center gap-2 mb-6">
            {questions.map((q, i) => {
              const a = answers[i];
              return (
                <div
                  key={q.id}
                  className={cn(
                    "h-1.5 flex-1 rounded-full transition-colors duration-300",
                    a === undefined
                      ? i === index ? "bg-primary/40" : "bg-muted"
                      : a === q.correctIndex ? "bg-green-500" : "bg-red-500",
                  )}
                />
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {finished ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="text-center py-4"
              >
                <p className="text-sm text-muted-foreground mb-1">Natijangiz</p>
                <p className="text-5xl font-black text-primary mb-3">
                  {score}/{questions.length}
                </p>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-6">
                  {score === questions.length
                    ? "Ajoyib! Endi haqiqiy imtihon formatidagi testlarda o'zingizni sinab ko'ring."
                    : "Har bir xato — o'sish uchun imkoniyat. Platformada qaysi mavzular zaif ekanini aniq ko'rasiz."}
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center gap-2 bg-primary text-white px-6 py-3 rounded-2xl font-semibold text-sm hover:bg-primary/90 transition-all shadow-lg shadow-primary/25"
                  >
                    To'liq tahlil uchun ro'yxatdan o'ting
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={restart}
                    className="inline-flex items-center justify-center gap-2 border border-border px-6 py-3 rounded-2xl font-semibold text-sm hover:bg-muted transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Qaytadan
                  </button>
                </div>
              </motion.div>
            ) : (
              <QuestionCard
                key={questions[index].id}
                number={index + 1}
                total={questions.length}
                selected={answers[index]}
                onSelect={(opt) =>
                  setAnswers((prev) => {
                    const next = [...prev];
                    next[index] = opt;
                    return next;
                  })
                }
                onNext={() => setIndex((i) => i + 1)}
                isLast={index === questions.length - 1}
                question={questions[index]}
              />
            )}
          </AnimatePresence>
        </div>
      </Reveal>
    </section>
  );
}

function QuestionCard({
  question,
  number,
  total,
  selected,
  onSelect,
  onNext,
  isLast,
}: {
  question: SampleQuestion;
  number: number;
  total: number;
  selected: number | undefined;
  onSelect: (opt: number) => void;
  onNext: () => void;
  isLast: boolean;
}) {
  const answered = selected !== undefined;
  const isCorrect = selected === question.correctIndex;

  return (
    <motion.div
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -16 }}
      transition={{ duration: 0.25 }}
    >
      <div className="flex items-center justify-between mb-3 text-xs">
        <span className="font-semibold text-muted-foreground">
          {number}-savol / {total}
        </span>
        <span className="bg-primary/10 text-primary font-semibold px-2.5 py-1 rounded-full">
          {question.topic}
        </span>
      </div>

      <div className="text-base md:text-lg font-medium mb-5">
        <MathText text={question.questionText} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {question.options.map((opt, i) => {
          const isRight = i === question.correctIndex;
          const isPicked = i === selected;
          return (
            <button
              key={i}
              disabled={answered}
              onClick={() => onSelect(i)}
              className={cn(
                "flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all",
                !answered && "border-border hover:border-primary/40 hover:bg-primary/5",
                answered && isRight && "border-green-500 bg-green-500/10",
                answered && isPicked && !isRight && "border-red-500 bg-red-500/10",
                answered && !isRight && !isPicked && "border-border opacity-60",
              )}
            >
              <span
                className={cn(
                  "w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0",
                  answered && isRight
                    ? "bg-green-500 text-white"
                    : answered && isPicked
                      ? "bg-red-500 text-white"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {LETTERS[i]}
              </span>
              <MathText text={opt} />
            </button>
          );
        })}
      </div>

      {answered && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-5 flex flex-col sm:flex-row sm:items-end gap-4"
        >
          <div
            className={cn(
              "flex-1 rounded-2xl p-4 text-sm",
              isCorrect ? "bg-green-500/10" : "bg-red-500/10",
            )}
          >
            <p
              className={cn(
                "flex items-center gap-1.5 font-semibold mb-1",
                isCorrect ? "text-green-700 dark:text-green-400" : "text-red-600 dark:text-red-400",
              )}
            >
              {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              {isCorrect ? "To'g'ri!" : "Noto'g'ri"}
            </p>
            <div className="text-muted-foreground">
              <MathText text={question.explanation} />
            </div>
          </div>
          <button
            onClick={onNext}
            className="inline-flex items-center justify-center gap-2 bg-primary text-white px-5 py-3 rounded-2xl font-semibold text-sm hover:bg-primary/90 transition-colors shrink-0"
          >
            {isLast ? "Natijani ko'rish" : "Keyingi savol"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </motion.div>
  );
}
