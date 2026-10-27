import { BarChart3, CheckCircle2, CreditCard, FileSearch, PlayCircle, Smartphone, Timer, TrendingUp, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import Reveal from "./Reveal";

// Mini-UI'lar faqat ko'rinish uchun chizilgan — ularda statistik raqam yo'q.

function AnalysisVisual() {
  return (
    <div className="rounded-2xl border border-border bg-background p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold">Savol tahlili</span>
        <span className="flex items-center gap-1 text-[11px] font-semibold text-red-600 dark:text-red-400">
          <XCircle className="w-3.5 h-3.5" /> Noto'g'ri
        </span>
      </div>
      <div className="space-y-1.5">
        <div className="h-2 rounded-full bg-muted w-full" />
        <div className="h-2 rounded-full bg-muted w-4/5" />
      </div>
      <div className="flex items-center gap-2 rounded-xl bg-green-500/10 px-3 py-2">
        <CheckCircle2 className="w-3.5 h-3.5 text-green-600 dark:text-green-400 shrink-0" />
        <div className="h-2 rounded-full bg-green-500/30 flex-1" />
      </div>
      <div className="flex flex-wrap gap-1.5">
        <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-primary/10 text-primary px-2 py-1 rounded-lg">
          <PlayCircle className="w-3 h-3" /> Video yechim
        </span>
        <span className="text-[11px] font-medium bg-accent/10 text-accent px-2 py-1 rounded-lg">Zaif mavzu</span>
      </div>
    </div>
  );
}

function StatsVisual() {
  const bars = ["h-[30%]", "h-[45%]", "h-[40%]", "h-[60%]", "h-[70%]", "h-[85%]"];
  return (
    <div className="rounded-2xl border border-border bg-background p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold">Natijalar dinamikasi</span>
        <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
      </div>
      <div className="flex items-end gap-1.5 h-20">
        {bars.map((h, i) => (
          <div
            key={i}
            className={cn("flex-1 rounded-t-md", h, i === bars.length - 1 ? "bg-primary" : "bg-primary/25")}
          />
        ))}
      </div>
    </div>
  );
}

function ExamVisual() {
  // Savollar navigatsiyasi: javob berilgan / joriy / bo'sh
  const cells = Array.from({ length: 15 }, (_, i) => (i < 8 ? "done" : i === 8 ? "current" : "empty"));
  return (
    <div className="rounded-2xl border border-border bg-background p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold">Savollar</span>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent bg-accent/10 px-2 py-1 rounded-lg">
          <Timer className="w-3 h-3" /> Taymer
        </span>
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {cells.map((c, i) => (
          <div
            key={i}
            className={cn(
              "aspect-square rounded-md",
              c === "done" && "bg-primary/80",
              c === "current" && "border-2 border-primary bg-primary/10",
              c === "empty" && "bg-muted",
            )}
          />
        ))}
      </div>
    </div>
  );
}

function MobileVisual() {
  return (
    <div className="flex justify-center">
      <div className="w-36 rounded-[1.75rem] border-4 border-foreground/80 bg-background p-2 shadow-lg">
        <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-foreground/20" />
        <div className="space-y-2">
          <div className="rounded-xl bg-primary/10 p-2 space-y-1">
            <div className="h-1.5 rounded-full bg-primary/40 w-3/4" />
            <div className="h-1.5 rounded-full bg-primary/25 w-1/2" />
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={cn(
                "flex items-center gap-1.5 rounded-lg border px-1.5 py-1.5",
                i === 1 ? "border-green-500 bg-green-500/10" : "border-border",
              )}
            >
              <div className={cn("w-3 h-3 rounded", i === 1 ? "bg-green-500" : "bg-muted")} />
              <div className="h-1.5 rounded-full bg-muted flex-1" />
            </div>
          ))}
          <div className="h-6 rounded-lg bg-primary" />
        </div>
      </div>
    </div>
  );
}

function ClickVisual() {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-3">
      <div className="w-28 h-16 rounded-2xl flex items-center justify-center bg-gray-950 px-4 shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/click-logo.svg" alt="Click" className="w-full h-auto" />
      </div>
      <div className="flex-1 w-full rounded-2xl border border-border bg-background p-3 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-green-500/10 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-4.5 h-4.5 text-green-600 dark:text-green-400" />
        </div>
        <div>
          <p className="text-xs font-semibold">Balans to'ldirildi</p>
          <p className="text-[11px] text-muted-foreground">Uzcard · Humo · QR kod</p>
        </div>
      </div>
    </div>
  );
}

const features = [
  {
    icon: FileSearch,
    title: "Batafsil tahlil",
    desc: "Har bir savol bo'yicha to'g'ri javob, yechim va video tushuntirish. Qaysi mavzu zaif ekanini darhol ko'rasiz.",
    visual: AnalysisVisual,
    className: "md:col-span-2",
  },
  {
    icon: BarChart3,
    title: "Shaxsiy statistika",
    desc: "Barcha natijalaringiz bir joyda — o'sishingizni kuzatib boring.",
    visual: StatsVisual,
    className: "",
  },
  {
    icon: Smartphone,
    title: "Mobil qulaylik",
    desc: "Telefondan ham xuddi kompyuterdagidek qulay test yeching.",
    visual: MobileVisual,
    className: "md:row-span-2",
  },
  {
    icon: Timer,
    title: "Real imtihon formati",
    desc: "Taymer, savollar navigatsiyasi va haqiqiy imtihon tuzilishi.",
    visual: ExamVisual,
    className: "",
  },
  {
    icon: CreditCard,
    title: "CLICK orqali to'lov",
    desc: "Balansni istalgan bank kartasi yoki QR kod orqali bir necha soniyada to'ldiring.",
    visual: ClickVisual,
    className: "md:col-span-2",
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="py-12 md:py-20">
      <div className="container mx-auto px-4">
        <Reveal className="text-center mb-8 md:mb-12">
          <h2 className="text-2xl md:text-4xl font-bold mb-2 md:mb-4">Platforma imkoniyatlari</h2>
          <p className="text-muted-foreground text-sm md:text-lg max-w-2xl mx-auto">
            Imtihonga tayyorgarlik uchun kerakli hamma narsa — bitta platformada
          </p>
        </Reveal>

        {/* lg: 4 ustun — 1-qator: tahlil(2) + statistika + mobil(2 qator); 2-qator: imtihon + CLICK(2) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {features.map((f, i) => (
            <Reveal
              key={f.title}
              delay={i * 0.06}
              className={cn(
                "rounded-3xl border border-border bg-card p-5 md:p-6 flex flex-col gap-5 hover:shadow-lg hover:border-primary/30 transition-[box-shadow,border-color] duration-300",
                f.className,
              )}
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-bold text-lg mb-1">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </div>
              <div className="mt-auto">
                <f.visual />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
