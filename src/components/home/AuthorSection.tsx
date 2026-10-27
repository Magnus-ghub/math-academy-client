"use client";

import { useState } from "react";
import { ExternalLink, Play, TrendingUp, Users } from "lucide-react";
import { socials } from "@/lib/landing/socials";
import Reveal from "./Reveal";

// TODO: owner'dan rasm olib public/images/author.jpg ga qo'yish
const AUTHOR_PHOTO = "/images/author.jpg";
// TODO: ko'rsatiladigan YouTube video ID (masalan "dQw4w9WgXcQ"); bo'sh bo'lsa video bloki chiqmaydi
const YOUTUBE_VIDEO_ID = "";

const stats = [
  { value: "50K+", label: "Obunachi", icon: Users },
  { value: "35M+", label: "Ko'rishlar", icon: TrendingUp },
];

export default function AuthorSection() {
  const [photoFailed, setPhotoFailed] = useState(false);
  const [playing, setPlaying] = useState(false);

  return (
    <section id="author" className="py-12 md:py-20">
      <Reveal className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-8 lg:gap-14 items-center">
          {/* Photo */}
          <div className="relative mx-auto">
            <div className="absolute -inset-3 rounded-[2.5rem] bg-linear-to-br from-primary/20 via-accent/10 to-transparent blur-xl pointer-events-none" />
            <div className="relative w-56 md:w-64 aspect-4/5 rounded-4xl overflow-hidden border border-border bg-muted shadow-xl">
              {photoFailed ? (
                <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-primary to-primary/70 text-white text-5xl font-black">
                  JS
                </div>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={AUTHOR_PHOTO}
                  alt="Jamshid Saidxonov"
                  className="w-full h-full object-cover object-top"
                  onError={() => setPhotoFailed(true)}
                  // Rasm hydration'dan oldin yuklanmay qolsa onError ishlamasligi mumkin
                  ref={(img) => {
                    if (img?.complete && img.naturalWidth === 0) setPhotoFailed(true);
                  }}
                />
              )}
            </div>
          </div>

          {/* Info */}
          <div className="text-center lg:text-left">
            <span className="inline-block bg-primary/10 text-primary text-xs font-semibold px-3 py-1.5 rounded-full mb-3">
              Muallif haqida
            </span>
            <h2 className="text-2xl md:text-4xl font-bold mb-3">Jamshid Saidxonov</h2>
            {/* TODO: owner'dan to'liq bio matnini olish */}
            <p className="text-muted-foreground leading-relaxed mb-6 max-w-xl mx-auto lg:mx-0">
              Matematika o&apos;qituvchisi, Saidxonov Academy asoschisi va «Milliy Sertifikat sA+ri Matematika»
              kitobi muallifi. YouTube va Telegram&apos;dagi darslari orqali o&apos;quvchilarni imtihonga tayyorlab
              kelmoqda.
            </p>

            <div className="flex gap-3 justify-center lg:justify-start mb-6">
              {stats.map(({ value, label, icon: Icon }) => (
                <div key={label} className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <div className="text-left">
                    <p className="text-lg font-black leading-none">{value}</p>
                    <p className="text-[11px] text-muted-foreground mt-1">{label}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
              {socials.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium hover:shadow-md hover:-translate-y-0.5 transition-all"
                >
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: s.color }}
                  >
                    <s.Icon className="w-4 h-4 text-white" />
                  </span>
                  {s.name}
                  <ExternalLink className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Video — iframe faqat bosilganda yuklanadi */}
        {YOUTUBE_VIDEO_ID && (
          <div className="max-w-3xl mx-auto mt-10 md:mt-14">
            <div className="relative aspect-video rounded-3xl overflow-hidden border border-border bg-muted shadow-lg">
              {playing ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_VIDEO_ID}?autoplay=1&rel=0`}
                  title="Jamshid Saidxonov — video dars"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              ) : (
                <button
                  onClick={() => setPlaying(true)}
                  className="group absolute inset-0 w-full h-full"
                  aria-label="Videoni ijro etish"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://i.ytimg.com/vi/${YOUTUBE_VIDEO_ID}/hqdefault.jpg`}
                    alt=""
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors" />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-[#FF0000] flex items-center justify-center shadow-xl group-hover:scale-105 transition-transform">
                      <Play className="w-7 h-7 md:w-8 md:h-8 text-white fill-white ml-1" />
                    </span>
                  </span>
                </button>
              )}
            </div>
          </div>
        )}
      </Reveal>
    </section>
  );
}
