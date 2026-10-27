import { Code2, GraduationCap, Send } from "lucide-react";
import Reveal from "./Reveal";

// Platforma dasturchisi haqida kichik karta — footer'dan oldin turadi
export default function DeveloperSection() {
  return (
    <section id="developer" className="py-10 md:py-14">
      <Reveal className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto rounded-3xl border border-border bg-card p-5 md:p-6 flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="w-16 h-16 rounded-2xl bg-linear-to-br from-primary to-primary/70 text-white text-xl font-black flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
            IN
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Platforma dasturchisi
            </p>
            <h3 className="font-bold text-lg leading-tight">Ilhom Nomozov</h3>
            <div className="flex flex-wrap justify-center sm:justify-start gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-primary" />
                Full stack developer
              </span>
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-primary" />
                Janubiy Koreyada talaba
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              CD IELTS mock platformasi muallifi
            </p>
          </div>

          <a
            href="https://t.me/ilhom_namoz"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 shrink-0 text-sm font-semibold text-white bg-[#2AABEE] hover:bg-[#229ED9] px-4 py-2.5 rounded-xl shadow-sm hover:shadow-md transition-all"
          >
            <Send className="w-4 h-4" />
            Telegram
          </a>
        </div>
      </Reveal>
    </section>
  );
}
