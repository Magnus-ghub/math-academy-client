"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { Plus, Pencil, Trash2, RotateCcw, RefreshCw, ListPlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import ConfirmModal from "@/components/admin/ConfirmModal";
import {
  GET_TOPICS,
  CREATE_TOPIC,
  UPDATE_TOPIC,
  DELETE_TOPIC,
  BULK_CREATE_TOPICS,
  RECOMPUTE_TOPIC_STATS,
} from "@/lib/graphql/topic";

const TEST_TYPES = [
  { value: "DTM", label: "DTM" },
  { value: "MILLIY_SERTIFIKAT", label: "Milliy Sertifikat" },
  { value: "ATTESTATSIYA", label: "Attestatsiya" },
  { value: "SAT", label: "SAT" },
];
const typeLabel = (v: string) => TEST_TYPES.find((t) => t.value === v)?.label ?? v;

interface TopicItem {
  id: string;
  section: string;
  name: string;
  testTypes: string[];
  tip: string | null;
  isActive: boolean;
  cohortAccuracy: number | null;
  cohortAttempts: number;
  questionCount: number;
}

interface TopicForm {
  section: string;
  name: string;
  tip: string;
  testTypes: string[];
}

const emptyForm = (testTypes: string[]): TopicForm => ({ section: "", name: "", tip: "", testTypes });

function TestTypeCheckboxes({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="flex flex-wrap gap-3">
      {TEST_TYPES.map((t) => (
        <label key={t.value} className="flex items-center gap-1.5 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={value.includes(t.value)}
            onChange={(e) =>
              onChange(e.target.checked ? [...value, t.value] : value.filter((v) => v !== t.value))
            }
          />
          {t.label}
        </label>
      ))}
    </div>
  );
}

function TopicFormFields({ form, setForm }: { form: TopicForm; setForm: (f: TopicForm) => void }) {
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          placeholder="Bo'lim (masalan: Algebra)"
          value={form.section}
          onChange={(e) => setForm({ ...form, section: e.target.value })}
        />
        <Input
          placeholder="Mavzu (masalan: Logarifmik tenglamalar)"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </div>
      <textarea
        rows={2}
        className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background resize-y"
        placeholder="O'quvchiga maslahat — mavzu zaif chiqqanda ko'rsatiladi (ixtiyoriy)"
        value={form.tip}
        onChange={(e) => setForm({ ...form, tip: e.target.value })}
      />
      <TestTypeCheckboxes value={form.testTypes} onChange={(testTypes) => setForm({ ...form, testTypes })} />
    </div>
  );
}

export default function AdminTopicsPage() {
  const [filterType, setFilterType] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  const [showBulk, setShowBulk] = useState(false);
  const [bulkText, setBulkText] = useState("");
  const [bulkTypes, setBulkTypes] = useState<string[]>(["DTM", "MILLIY_SERTIFIKAT"]);
  const [newForm, setNewForm] = useState<TopicForm | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<TopicForm>(emptyForm([]));
  const [deleteTarget, setDeleteTarget] = useState<TopicItem | null>(null);

  const { data, loading, refetch } = useQuery<{ getTopics: TopicItem[] }>(GET_TOPICS, {
    variables: { testType: filterType || undefined, includeInactive: showInactive },
    fetchPolicy: "cache-and-network",
  });
  const topics = data?.getTopics ?? [];
  const sections = [...new Set(topics.map((t) => t.section))];

  const onError = (e: Error) => toast.error(e.message || "Xatolik yuz berdi");
  const [createTopic, { loading: creating }] = useMutation(CREATE_TOPIC, { onError });
  const [updateTopic, { loading: updating }] = useMutation(UPDATE_TOPIC, { onError });
  const [deleteTopic] = useMutation(DELETE_TOPIC, { onError });
  const [bulkCreate, { loading: bulkLoading }] = useMutation<{
    bulkCreateTopics: { created: number; skipped: number };
  }>(BULK_CREATE_TOPICS, { onError });
  const [recompute, { loading: recomputing }] = useMutation<{ recomputeTopicStats: number }>(
    RECOMPUTE_TOPIC_STATS,
    { onError }
  );

  const formIsValid = (f: TopicForm) =>
    f.section.trim().length >= 2 && f.name.trim().length >= 2 && f.testTypes.length > 0;

  const handleCreate = async () => {
    if (!newForm) return;
    const res = await createTopic({ variables: { input: { ...newForm, tip: newForm.tip || undefined } } });
    if (!res.data) return;
    toast.success("Mavzu qo'shildi");
    setNewForm(null);
    refetch();
  };

  const handleUpdate = async (id: string) => {
    const res = await updateTopic({ variables: { topicId: id, input: editForm } });
    if (!res.data) return;
    toast.success("Saqlandi");
    setEditId(null);
    refetch();
  };

  const handleBulk = async () => {
    const res = await bulkCreate({ variables: { input: { text: bulkText, testTypes: bulkTypes } } });
    const r = res.data?.bulkCreateTopics;
    if (!r) return;
    toast.success(`${r.created} ta mavzu qo'shildi${r.skipped ? `, ${r.skipped} tasi avvaldan bor` : ""}`);
    setBulkText("");
    setShowBulk(false);
    refetch();
  };

  const handleRecompute = async () => {
    const res = await recompute();
    if (res.data) {
      toast.success(`${res.data.recomputeTopicStats} ta mavzu bo'yicha statistika yangilandi`);
      refetch();
    }
  };

  const startEdit = (t: TopicItem) => {
    setEditId(t.id);
    setEditForm({ section: t.section, name: t.name, tip: t.tip ?? "", testTypes: t.testTypes });
  };

  const restore = async (t: TopicItem) => {
    const res = await updateTopic({ variables: { topicId: t.id, input: { isActive: true } } });
    if (res.data) {
      toast.success("Mavzu tiklandi");
      refetch();
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Mavzular</h1>
          <p className="text-muted-foreground text-sm">
            Savollar shu ro&apos;yxatdagi mavzularga bog&apos;lanadi — o&apos;quvchining zaif
            mavzulari shu asosda aniqlanadi
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleRecompute}
            disabled={recomputing}
            title="Barcha o'quvchilarning mavzular bo'yicha o'rtacha natijasi (har kuni avtomatik yangilanadi)"
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${recomputing ? "animate-spin" : ""}`} />
            Statistikani yangilash
          </button>
          <button
            onClick={() => setShowBulk((v) => !v)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border text-sm hover:bg-muted transition-colors"
          >
            <ListPlus className="w-4 h-4" />
            Ro&apos;yxatdan qo&apos;shish
          </button>
          <button
            onClick={() => setNewForm(emptyForm(filterType ? [filterType] : ["DTM", "MILLIY_SERTIFIKAT"]))}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Mavzu qo&apos;shish
          </button>
        </div>
      </div>

      {showBulk && (
        <div className="bg-background rounded-2xl border border-border p-5 mb-4 space-y-3">
          <p className="text-sm font-medium">Ko&apos;p mavzuni bir yo&apos;la qo&apos;shish</p>
          <p className="text-xs text-muted-foreground">
            Har bir qatorga bitta mavzu: <code>Bo&apos;lim | Mavzu | Maslahat</code> (maslahat
            ixtiyoriy). Avvaldan bor mavzular o&apos;tkazib yuboriladi.
          </p>
          <textarea
            rows={8}
            className="w-full border border-border rounded-lg px-3 py-2 text-sm font-mono bg-background resize-y"
            placeholder={"Algebra | Logarifmik tenglamalar | Logarifm xossalarini takrorlang\nAlgebra | Kvadrat tenglamalar\nGeometriya | Uchburchak yuzi"}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
          />
          <TestTypeCheckboxes value={bulkTypes} onChange={setBulkTypes} />
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowBulk(false)} className="px-4 py-2 rounded-xl text-sm hover:bg-muted">
              Bekor qilish
            </button>
            <button
              onClick={handleBulk}
              disabled={!bulkText.trim() || !bulkTypes.length || bulkLoading}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium disabled:opacity-50"
            >
              {bulkLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              Qo&apos;shish
            </button>
          </div>
        </div>
      )}

      {newForm && (
        <div className="bg-background rounded-2xl border border-primary/40 p-5 mb-4 space-y-3">
          <p className="text-sm font-medium">Yangi mavzu</p>
          <TopicFormFields form={newForm} setForm={setNewForm} />
          <div className="flex justify-end gap-2">
            <button onClick={() => setNewForm(null)} className="px-4 py-2 rounded-xl text-sm hover:bg-muted">
              Bekor qilish
            </button>
            <button
              onClick={handleCreate}
              disabled={!formIsValid(newForm) || creating}
              className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium disabled:opacity-50"
            >
              Saqlash
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="flex gap-1 bg-muted p-1 rounded-xl">
          {[{ value: "", label: "Hammasi" }, ...TEST_TYPES].map((t) => (
            <button
              key={t.value}
              onClick={() => setFilterType(t.value)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filterType === t.value ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-1.5 text-sm text-muted-foreground ml-auto cursor-pointer">
          <input type="checkbox" checked={showInactive} onChange={(e) => setShowInactive(e.target.checked)} />
          Nofaollarni ko&apos;rsatish
        </label>
      </div>

      {loading && !data ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-muted rounded-2xl h-24 animate-pulse" />
          ))}
        </div>
      ) : topics.length === 0 ? (
        <div className="bg-background rounded-2xl border border-border p-12 text-center text-muted-foreground">
          <p>Hali mavzu qo&apos;shilmagan</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sections.map((section) => {
            const items = topics.filter((t) => t.section === section);
            return (
              <div key={section} className="bg-background rounded-2xl border border-border overflow-hidden">
                <div className="px-5 py-3 bg-muted/50 border-b border-border flex items-center justify-between">
                  <h2 className="font-semibold text-sm">{section}</h2>
                  <span className="text-xs text-muted-foreground">{items.length} ta mavzu</span>
                </div>
                <div className="divide-y divide-border">
                  {items.map((t) =>
                    editId === t.id ? (
                      <div key={t.id} className="p-5 space-y-3">
                        <TopicFormFields form={editForm} setForm={setEditForm} />
                        <div className="flex justify-end gap-2">
                          <button onClick={() => setEditId(null)} className="px-4 py-2 rounded-xl text-sm hover:bg-muted">
                            Bekor qilish
                          </button>
                          <button
                            onClick={() => handleUpdate(t.id)}
                            disabled={!formIsValid(editForm) || updating}
                            className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium disabled:opacity-50"
                          >
                            Saqlash
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div key={t.id} className={`px-5 py-3 flex items-start gap-3 ${t.isActive ? "" : "opacity-50"}`}>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-sm">{t.name}</span>
                            {!t.isActive && (
                              <span className="px-2 py-0.5 rounded-full text-xs bg-muted text-muted-foreground">
                                Nofaol
                              </span>
                            )}
                            {t.testTypes.map((tt) => (
                              <span key={tt} className="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary">
                                {typeLabel(tt)}
                              </span>
                            ))}
                          </div>
                          {t.tip && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">💡 {t.tip}</p>}
                          <p className="text-xs text-muted-foreground mt-1">
                            {t.questionCount} ta savol
                            {t.cohortAccuracy != null &&
                              ` · o'quvchilar o'rtachasi ${Math.round(t.cohortAccuracy * 100)}% (${t.cohortAttempts} javob)`}
                          </p>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          {t.isActive ? (
                            <>
                              <button
                                onClick={() => startEdit(t)}
                                className="p-2 rounded-lg hover:bg-muted transition-colors"
                                title="Tahrirlash"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setDeleteTarget(t)}
                                className="p-2 rounded-lg hover:bg-red-50 text-red-600 transition-colors"
                                title="O'chirish"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => restore(t)}
                              className="p-2 rounded-lg hover:bg-muted transition-colors"
                              title="Tiklash"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Mavzuni o'chirasizmi?"
        description={
          deleteTarget?.questionCount
            ? `"${deleteTarget.name}" ${deleteTarget.questionCount} ta savolga bog'langan — o'quvchilar statistikasi saqlanib qolishi uchun mavzu o'chirilmaydi, faqat nofaol qilinadi.`
            : `"${deleteTarget?.name}" butunlay o'chiriladi.`
        }
        confirmLabel="Ha, o'chirish"
        onConfirm={async () => {
          const target = deleteTarget;
          setDeleteTarget(null);
          if (!target) return;
          const res = await deleteTopic({ variables: { topicId: target.id } });
          if (res.data) {
            toast.success("Mavzu o'chirildi");
            refetch();
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
