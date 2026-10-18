"use client";

import { useMemo, useState } from "react";
import { useMutation } from "@apollo/client/react";
import { ArrowLeft, Check, Loader2, Sparkles, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { MathText } from "@/components/MathText";
import { ENSURE_TOPICS } from "@/lib/graphql/topic";
import type { PromptTopic } from "@/lib/topic-prompt";

// AI qaytargan savol: topicId — mavjud mavzu, newTopic — AI taklif qilgan yangisi
interface ImportedQuestion {
  questionText: string;
  topicId?: string | null;
  newTopic?: { section?: string; name?: string } | null;
  [key: string]: unknown;
}

// AI taklif qilgan yangi mavzu; admin uni tahrirlab yangi mavzu sifatida
// qo'shishi yoki mavjud mavzuga bog'lashi mumkin
interface Proposal {
  key: string;
  section: string;
  name: string;
  mapToId: string; // "" — yangi mavzu sifatida yaratiladi
}

// Savolning tanlangan mavzusi: mavjud ID, "new:<key>" yoki "" (belgilanmagan)
type Choice = string;

const NEW_PREFIX = "new:";
const proposalKey = (section: string, name: string) =>
  `${section.trim().toLowerCase()}|${name.trim().toLowerCase()}`;

interface Props {
  questions: ImportedQuestion[];
  topics: PromptTopic[];
  testType: string;
  submitting: boolean;
  submitLabel: string;
  onBack: () => void;
  // Mavzular hal qilingan, faqat topicId qolgan savollar
  onConfirm: (questions: Record<string, unknown>[]) => void;
}

export function TopicReviewPanel({ questions, topics, testType, submitting, submitLabel, onBack, onConfirm }: Props) {
  const knownIds = useMemo(() => new Set(topics.map((t) => t.id)), [topics]);

  // AI javobini boshlang'ich holatga aylantirish: mavjud ID → shu mavzu,
  // newTopic → taklif, ro'yxatda yo'q (AI o'ylab topgan) ID → belgilanmagan
  const initial = useMemo(() => {
    const proposals = new Map<string, Proposal>();
    let unknownIds = 0;
    const choices: Choice[] = questions.map((q) => {
      if (q.topicId && knownIds.has(q.topicId)) return q.topicId;
      if (q.topicId) unknownIds++;
      const section = q.newTopic?.section?.trim();
      const name = q.newTopic?.name?.trim();
      if (section && name) {
        const key = proposalKey(section, name);
        if (!proposals.has(key)) proposals.set(key, { key, section, name, mapToId: "" });
        return NEW_PREFIX + key;
      }
      return "";
    });
    return { proposals: [...proposals.values()], choices, unknownIds };
  }, [questions, knownIds]);

  const [proposals, setProposals] = useState<Proposal[]>(initial.proposals);
  const [choices, setChoices] = useState<Choice[]>(initial.choices);
  const [ensureTopics, { loading: ensuring }] = useMutation<{
    ensureTopics: { id: string }[];
  }>(ENSURE_TOPICS, { onError: (e) => toast.error(e.message || "Mavzularni saqlab bo'lmadi") });

  const sections = [...new Set(topics.map((t) => t.section))];
  const usage = (key: string) => choices.filter((c) => c === NEW_PREFIX + key).length;
  const activeProposals = proposals.filter((p) => usage(p.key) > 0);
  const assigned = choices.filter(Boolean).length;
  const proposalInvalid = activeProposals.some(
    (p) => !p.mapToId && (p.section.trim().length < 2 || p.name.trim().length < 2)
  );

  const updateProposal = (key: string, patch: Partial<Proposal>) =>
    setProposals((ps) => ps.map((p) => (p.key === key ? { ...p, ...patch } : p)));

  const handleConfirm = async () => {
    // Yangi sifatida qoldirilgan takliflar bazada yaratiladi (yoki mavjudi topiladi)
    const toCreate = activeProposals.filter((p) => !p.mapToId);
    const resolved = new Map<string, string>();
    activeProposals.filter((p) => p.mapToId).forEach((p) => resolved.set(p.key, p.mapToId));

    if (toCreate.length) {
      const res = await ensureTopics({
        variables: {
          testType,
          topics: toCreate.map((p) => ({ section: p.section.trim(), name: p.name.trim() })),
        },
      });
      const created = res.data?.ensureTopics;
      if (!created) return;
      toCreate.forEach((p, i) => resolved.set(p.key, created[i].id));
    }

    onConfirm(
      questions.map((q, i) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { newTopic, ...rest } = q;
        const c = choices[i];
        const topicId = c.startsWith(NEW_PREFIX) ? resolved.get(c.slice(NEW_PREFIX.length)) : c;
        return { ...rest, topicId: topicId || null };
      })
    );
  };

  const busy = ensuring || submitting;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold">Mavzularni tasdiqlang</p>
          <p className="text-xs text-muted-foreground">
            AI har bir savolga mavzu tanladi — tekshirib, kerak bo&apos;lsa o&apos;zgartiring.{" "}
            {assigned}/{questions.length} ta savolga mavzu belgilangan.
          </p>
        </div>
      </div>

      {initial.unknownIds > 0 && (
        <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          AI {initial.unknownIds} ta savolda ro&apos;yxatda yo&apos;q mavzu ID sini yozgan — ular belgilanmagan
          holatga o&apos;tkazildi, qo&apos;lda tanlang.
        </div>
      )}

      {activeProposals.length > 0 && (
        <div className="border border-primary/30 bg-primary/5 rounded-xl p-4 space-y-3">
          <p className="flex items-center gap-2 text-sm font-medium">
            <Sparkles className="w-4 h-4 text-primary" />
            AI taklif qilgan yangi mavzular
          </p>
          {activeProposals.map((p) => (
            <div key={p.key} className="bg-background rounded-xl border border-border p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">{usage(p.key)} ta savolda</span>
                <select
                  className="border border-border rounded-lg px-2 py-1 text-xs bg-background max-w-[60%]"
                  value={p.mapToId}
                  onChange={(e) => updateProposal(p.key, { mapToId: e.target.value })}
                >
                  <option value="">Yangi mavzu sifatida qo&apos;shish</option>
                  {sections.map((section) => (
                    <optgroup key={section} label={`Mavjudiga bog'lash — ${section}`}>
                      {topics
                        .filter((t) => t.section === section)
                        .map((t) => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              {!p.mapToId && (
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    placeholder="Bo'lim"
                    value={p.section}
                    onChange={(e) => updateProposal(p.key, { section: e.target.value })}
                  />
                  <Input
                    placeholder="Mavzu"
                    value={p.name}
                    onChange={(e) => updateProposal(p.key, { name: e.target.value })}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="border border-border rounded-xl divide-y divide-border max-h-[45vh] overflow-y-auto">
        {questions.map((q, i) => (
          <div key={i} className="p-3 flex flex-col sm:flex-row sm:items-start gap-2">
            <div className="flex-1 min-w-0 flex gap-1 text-sm">
              <span className="font-semibold shrink-0">{i + 1}.</span>
              <div className="min-w-0 line-clamp-2">
                <MathText text={String(q.questionText).slice(0, 220)} />
              </div>
            </div>
            <select
              className={`sm:w-64 shrink-0 border rounded-lg px-2 py-1.5 text-xs bg-background ${
                choices[i] ? "border-border" : "border-dashed border-amber-400"
              }`}
              value={choices[i]}
              onChange={(e) => setChoices((cs) => cs.map((c, j) => (j === i ? e.target.value : c)))}
            >
              <option value="">— Belgilanmagan —</option>
              {proposals.length > 0 && (
                <optgroup label="Yangi (AI taklifi)">
                  {proposals.map((p) => (
                    <option key={p.key} value={NEW_PREFIX + p.key}>
                      ✨ {p.mapToId ? topics.find((t) => t.id === p.mapToId)?.name : p.name}
                    </option>
                  ))}
                </optgroup>
              )}
              {sections.map((section) => (
                <optgroup key={section} label={section}>
                  {topics
                    .filter((t) => t.section === section)
                    .map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                </optgroup>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          onClick={onBack}
          disabled={busy}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-muted disabled:opacity-40"
        >
          <ArrowLeft className="w-4 h-4" />
          Orqaga
        </button>
        <button
          onClick={handleConfirm}
          disabled={busy || proposalInvalid}
          className="flex-1 flex items-center justify-center gap-2 bg-primary text-white py-2.5 rounded-xl font-medium hover:bg-primary/90 disabled:opacity-40 transition-colors"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          {submitLabel}
        </button>
      </div>
    </div>
  );
}
