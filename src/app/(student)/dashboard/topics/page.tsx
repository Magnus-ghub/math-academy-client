"use client";

import Link from "next/link";
import { useQuery } from "@apollo/client/react";
import { TrendingUp, TrendingDown, Lightbulb, Target, Award, BookOpen } from "lucide-react";
import { GET_MY_TOPIC_ANALYSIS } from "@/lib/graphql/topic";

type Mastery = "WEAK" | "OK" | "STRONG" | "INSUFFICIENT";

interface PracticeTest {
  testId: string;
  testTitle: string;
  testType: string;
  questionCount: number;
}

interface TopicStat {
  topicId: string;
  section: string;
  name: string;
  tip: string | null;
  attempts: number;
  correct: number;
  score: number;
  cohortAccuracy: number;
  mastery: Mastery;
  trend: number | null;
  practiceTests: PracticeTest[];
}

interface Analysis {
  analyzedAnswers: number;
  windowDays: number;
  topics: TopicStat[];
}

const masteryStyles: Record<Mastery, { label: string; className: string }> = {
  WEAK: { label: "Qiynalyapsiz", className: "bg-red-100 text-red-700" },
  OK: { label: "Yaxshi", className: "bg-blue-100 text-blue-700" },
  STRONG: { label: "Kuchli", className: "bg-green-100 text-green-700" },
  INSUFFICIENT: { label: "Kam ma'lumot", className: "bg-muted text-muted-foreground" },
};

// TWO_PART savollarda yarim ball bo'lishi mumkin (masalan 7.5)
const formatCount = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const percent = (n: number) => Math.round(n * 100);

function Trend({ value }: { value: number | null }) {
  if (value == null || Math.abs(value) < 5) return null;
  const up = value > 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span
      className={`flex items-center gap-1 text-xs font-medium ${up ? "text-green-700" : "text-red-600"}`}
      title="Oxirgi 30 kun avvalgi davrga nisbatan"
    >
      <Icon className="w-3.5 h-3.5" />
      {up ? "+" : ""}
      {value}%
    </span>
  );
}

// O'quvchi bahosi va boshqa o'quvchilar o'rtachasi bitta chiziqda
function ScoreBar({ score, cohort }: { score: number; cohort: number }) {
  return (
    <div className="relative h-2 rounded-full bg-muted">
      <div
        className="absolute inset-y-0 left-0 rounded-full bg-primary"
        style={{ width: `${percent(score)}%` }}
      />
      <div
        className="absolute -top-1 -bottom-1 w-0.5 bg-foreground/60"
        style={{ left: `${percent(cohort)}%` }}
        title={`O'quvchilar o'rtachasi: ${percent(cohort)}%`}
      />
    </div>
  );
}

function WeakTopicCard({ topic }: { topic: TopicStat }) {
  return (
    <div className="bg-background rounded-2xl border border-red-200 p-5">
      <div className="flex items-start justify-between gap-3 mb-1">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{topic.section}</p>
          <h3 className="font-semibold">{topic.name}</h3>
        </div>
        <Trend value={topic.trend} />
      </div>

      <p className="text-sm text-muted-foreground mb-3">
        {formatCount(topic.attempts)} ta savoldan {formatCount(topic.correct)} tasi to&apos;g&apos;ri
        <span className="text-xs"> · o&apos;rtacha o&apos;quvchi {percent(topic.cohortAccuracy)}%</span>
      </p>
      <ScoreBar score={topic.score} cohort={topic.cohortAccuracy} />

      {topic.tip && (
        <div className="flex gap-2 mt-4 p-3 rounded-xl bg-amber-50 text-amber-900 text-sm">
          <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="whitespace-pre-line">{topic.tip}</p>
        </div>
      )}

      {topic.practiceTests.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-medium text-muted-foreground mb-2">Mashq uchun testlar:</p>
          <div className="space-y-1.5">
            {topic.practiceTests.map((t) => (
              <Link
                key={t.testId}
                href={t.testType === "SAT" ? `/sat/${t.testId}` : `/exam/${t.testId}`}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-border text-sm hover:border-primary hover:text-primary transition-colors"
              >
                <span className="truncate">{t.testTitle}</span>
                <span className="text-xs text-muted-foreground shrink-0">
                  shu mavzudan {t.questionCount} ta savol
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function MyTopicsPage() {
  const { data, loading } = useQuery<{ getMyTopicAnalysis: Analysis }>(GET_MY_TOPIC_ANALYSIS, {
    fetchPolicy: "cache-and-network",
  });
  const analysis = data?.getMyTopicAnalysis;

  if (loading && !analysis) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-muted rounded-2xl h-32 animate-pulse" />
        ))}
      </div>
    );
  }

  const topics = analysis?.topics ?? [];
  const weak = topics.filter((t) => t.mastery === "WEAK");
  const strong = topics.filter((t) => t.mastery === "STRONG");

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Mavzular tahlili</h1>
        <p className="text-muted-foreground text-sm">
          {analysis?.analyzedAnswers
            ? `Oxirgi ${Math.round(analysis.windowDays / 30)} oydagi ${analysis.analyzedAnswers} ta javobingiz asosida`
            : "Testlardagi javoblaringiz asosida qaysi mavzularda qiynalayotganingiz aniqlanadi"}
        </p>
      </div>

      {topics.length === 0 ? (
        <div className="bg-background rounded-2xl border border-border p-12 text-center">
          <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
          <p className="font-medium mb-1">Hali tahlil uchun ma&apos;lumot yetarli emas</p>
          <p className="text-sm text-muted-foreground mb-4">
            Bir nechta test ishlang — natijalaringiz mavzular bo&apos;yicha shu yerda ko&apos;rinadi
          </p>
          <Link href="/dashboard/tests">
            <button className="bg-primary text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors">
              Testlarga o&apos;tish
            </button>
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          <section>
            <h2 className="flex items-center gap-2 font-semibold mb-3">
              <Target className="w-4 h-4 text-red-600" />
              E&apos;tibor berish kerak bo&apos;lgan mavzular
            </h2>
            {weak.length === 0 ? (
              <div className="bg-background rounded-2xl border border-border p-6 text-sm text-muted-foreground">
                Hozircha alohida qiynalayotgan mavzu topilmadi — shunday davom eting! 🎉
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {weak.map((t) => (
                  <WeakTopicCard key={t.topicId} topic={t} />
                ))}
              </div>
            )}
          </section>

          {strong.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 font-semibold mb-3">
                <Award className="w-4 h-4 text-green-700" />
                Kuchli mavzularingiz
              </h2>
              <div className="flex flex-wrap gap-2">
                {strong.map((t) => (
                  <span key={t.topicId} className="px-3 py-1.5 rounded-full bg-green-100 text-green-800 text-sm">
                    {t.name} · {percent(t.correct / t.attempts)}%
                  </span>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="font-semibold mb-3">Barcha mavzular</h2>
            <div className="bg-background rounded-2xl border border-border divide-y divide-border">
              {topics.map((t) => (
                <div key={t.topicId} className="px-5 py-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <div className="flex-1 min-w-48">
                    <p className="text-sm font-medium">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.section}</p>
                  </div>
                  <div className="w-32">
                    <ScoreBar score={t.score} cohort={t.cohortAccuracy} />
                  </div>
                  <span className="text-xs text-muted-foreground w-20 text-right">
                    {formatCount(t.correct)}/{formatCount(t.attempts)}
                  </span>
                  <Trend value={t.trend} />
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${masteryStyles[t.mastery].className}`}>
                    {masteryStyles[t.mastery].label}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Chiziqdagi qora belgi — boshqa o&apos;quvchilarning shu mavzudagi o&apos;rtacha natijasi.
              So&apos;nggi javoblar eskilaridan kuchliroq hisobga olinadi.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
