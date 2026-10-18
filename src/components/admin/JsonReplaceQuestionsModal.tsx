"use client";

import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { X, Copy, Check, AlertCircle, AlertTriangle } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth.store";
import { getAiPrompt } from "@/lib/ai-test-prompt";
import { buildTopicPromptSection, type PromptTopic } from "@/lib/topic-prompt";
import { GET_TOPICS } from "@/lib/graphql/topic";
import { TopicReviewPanel } from "@/components/admin/TopicReviewPanel";
import { isValidQuestionShape } from "@/lib/question-json-validation";
import { validateLatex } from "@/components/MathText";
import { toast } from "sonner";

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace("/graphql", "") ?? "http://localhost:4000";

interface Props {
  testId: string;
  testType: string;
  currentQuestionCount: number;
  onClose: () => void;
  onSuccess: () => void;
}

export function JsonReplaceQuestionsModal({ testId, testType, currentQuestionCount, onClose, onSuccess }: Props) {
  const { accessToken } = useAuthStore();
  const [jsonText, setJsonText] = useState("");
  const [jsonError, setJsonError] = useState("");
  const [loading, setLoading] = useState(false);
  const [promptCopied, setPromptCopied] = useState(false);
  const [confirmChecked, setConfirmChecked] = useState(false);
  // AI JSON'i tekshiruvdan o'tgach, yuklashdan oldin mavzularni tasdiqlash bosqichi
  const [reviewQuestions, setReviewQuestions] = useState<any[] | null>(null);

  const { data: topicsData } = useQuery<{ getTopics: PromptTopic[] }>(GET_TOPICS, {
    variables: { testType },
  });
  const topics = topicsData?.getTopics ?? [];
  const aiPrompt = getAiPrompt(testType) + buildTopicPromptSection(topics);

  const copyPrompt = () => {
    navigator.clipboard.writeText(aiPrompt);
    setPromptCopied(true);
    setTimeout(() => setPromptCopied(false), 2000);
  };

  const handleReplace = async () => {
    setJsonError("");
    let parsed: any;
    try {
      parsed = JSON.parse(jsonText.trim());
    } catch {
      setJsonError("JSON formati noto'g'ri.");
      return;
    }

    const questions = Array.isArray(parsed) ? parsed : parsed.questions;
    if (!Array.isArray(questions) || questions.length === 0) {
      setJsonError('"questions" massivi topilmadi yoki bo\'sh.');
      return;
    }
    const invalid = questions.find((q: any) => !isValidQuestionShape(q, testType));
    if (invalid) {
      setJsonError(
        'Har bir savol "questionText" va 4 ta "options" (yoki SAT/Milliy Sertifikat uchun SPR/MATCHING/TWO_PART shakli) bo\'lishi kerak.'
      );
      return;
    }

    const latexIssues: string[] = [];
    questions.forEach((q: { questionText?: string; options?: string[] }, qi: number) => {
      validateLatex(String(q.questionText ?? "")).forEach((err) =>
        latexIssues.push(`${qi + 1}-savol matni: ${err}`)
      );
      (q.options ?? []).forEach((opt: string, oi: number) => {
        validateLatex(String(opt ?? "")).forEach((err) =>
          latexIssues.push(`${qi + 1}-savol, ${String.fromCharCode(65 + oi)} varianti: ${err}`)
        );
      });
    });
    if (latexIssues.length > 0) {
      setJsonError(
        `LaTeX xatolari topildi, avval JSON'ni tuzating:\n${latexIssues.slice(0, 8).join("\n")}${
          latexIssues.length > 8 ? `\n... yana ${latexIssues.length - 8} ta xato` : ""
        }`
      );
      return;
    }

    setReviewQuestions(questions);
  };

  const uploadQuestions = async (questions: Record<string, unknown>[]) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/upload/json-test`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ testId, questions, replace: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Xatolik");
      toast.success(`Eski savollar o'chirildi, ${data.totalQuestions} ta yangi savol yuklandi!`);
      onSuccess();
      onClose();
    } catch (e: any) {
      setJsonError(e.message || "Server xatosi");
      setReviewQuestions(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-background rounded-2xl border border-border w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-border shrink-0">
          <div>
            <h2 className="font-bold text-lg">JSON orqali qayta yaratish</h2>
            <p className="text-xs text-muted-foreground">Mavjud savollarni o&apos;chirib, yangilari bilan almashtirish</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {reviewQuestions ? (
          <div className="flex-1 overflow-y-auto p-6">
            <TopicReviewPanel
              questions={reviewQuestions}
              topics={topics}
              testType={testType}
              submitting={loading}
              submitLabel="Eskisini o'chirib, yangisini yuklash"
              onBack={() => setReviewQuestions(null)}
              onConfirm={uploadQuestions}
            />
          </div>
        ) : (
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="flex items-start gap-2 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl text-sm text-red-700 dark:text-red-300">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              Diqqat: bu amal ushbu testning <strong>barcha {currentQuestionCount} ta mavjud savolini butunlay o&apos;chirib</strong>,
              o&apos;rniga quyidagi JSON&apos;dagi savollarni qo&apos;yadi. Test allaqachon nashr etilgan (publish) bo&apos;lsa ham amal qiladi.
              Bu amalni ortga qaytarib bo&apos;lmaydi.
            </p>
          </div>

          <div className="relative">
            <pre className="bg-muted rounded-xl p-4 text-xs overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed text-muted-foreground">
              {aiPrompt}
            </pre>
            <button
              onClick={copyPrompt}
              className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background border border-border text-xs font-medium hover:bg-muted transition-colors"
            >
              {promptCopied
                ? <><Check className="w-3.5 h-3.5 text-green-600" />Nusxalandi!</>
                : <><Copy className="w-3.5 h-3.5" />Nusxalash</>}
            </button>
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">AI qaytargan JSON</label>
            <textarea
              className="w-full border border-border rounded-xl px-3 py-2.5 text-xs font-mono bg-background resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
              rows={10}
              placeholder={'{\n  "questions": [\n    {\n      "questionText": "...",\n      "options": ["A", "B", "C", "D"],\n      "correctAnswer": 0\n    }\n  ]\n}'}
              value={jsonText}
              onChange={(e) => { setJsonText(e.target.value); setJsonError(""); }}
            />
          </div>

          {jsonError && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 whitespace-pre-line">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              {jsonError}
            </div>
          )}

          <label className="flex items-start gap-2.5 text-sm cursor-pointer select-none">
            <input
              type="checkbox"
              checked={confirmChecked}
              onChange={(e) => setConfirmChecked(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              Tushundim — mavjud {currentQuestionCount} ta savol butunlay o&apos;chiriladi va o&apos;rniga yuqoridagi JSON&apos;dagi savollar qo&apos;yiladi.
            </span>
          </label>

          <button
            onClick={handleReplace}
            disabled={!jsonText.trim() || !confirmChecked || loading}
            className="w-full flex items-center justify-center gap-2 bg-red-600 text-white py-2.5 rounded-xl font-medium hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Check className="w-4 h-4" />
            Tekshirish va mavzularni ko&apos;rish
          </button>
        </div>
        )}
      </div>
    </div>
  );
}
