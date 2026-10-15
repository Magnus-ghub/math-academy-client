"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { Send, FlaskConical, ImagePlus, Loader2, X, Image as ImageIcon, Video } from "lucide-react";
import { toast } from "sonner";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { GET_BROADCASTS, SEND_BROADCAST } from "@/lib/graphql/broadcast";
import { GET_ALL_GROUPS } from "@/lib/graphql/group";
import { useAuthStore } from "@/lib/store/auth.store";

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace("/graphql", "") ?? "http://localhost:4000";

// Telegram limiti: oddiy xabar 4096, rasm/video izohi 1024 belgi
const MAX_TEXT_LENGTH = 4096;
const MAX_CAPTION_LENGTH = 1024;
const ACCEPTED_MEDIA_TYPES = ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/quicktime"];

const audienceLabels: Record<string, string> = {
  ALL: "Barcha foydalanuvchilar",
  STUDENTS: "O'quvchilar",
  TEACHERS: "O'qituvchilar",
  GROUP: "Guruh",
  ME: "Sinov (faqat menga)",
};

interface BroadcastItem {
  id: string;
  message: string;
  mediaType: "PHOTO" | "VIDEO" | null;
  audience: string;
  groupName: string | null;
  total: number;
  sent: number;
  failed: number;
  status: string;
  createdAt: string;
}

// Telegram serveriga yuklangan media — mediaFileId sendBroadcast'ga beriladi,
// previewUrl esa faqat shu sahifada ko'rsatish uchun (brauzerdagi fayl)
interface UploadedMedia {
  mediaType: "PHOTO" | "VIDEO";
  mediaFileId: string;
  previewUrl: string;
}

interface GroupOption {
  id: string;
  groupName: string;
  memberCount: number;
}

const statusColors: Record<string, string> = {
  SENDING: "bg-blue-100 text-blue-700",
  DONE: "bg-green-100 text-green-700",
  INTERRUPTED: "bg-red-100 text-red-700",
};

const statusLabels: Record<string, string> = {
  SENDING: "Yuborilmoqda",
  DONE: "Yuborildi",
  INTERRUPTED: "To'xtab qolgan",
};

export default function AdminBroadcastPage() {
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState("ALL");
  const [groupId, setGroupId] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [media, setMedia] = useState<UploadedMedia | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { accessToken } = useAuthStore();

  const { data, refetch, startPolling, stopPolling } = useQuery<{
    getBroadcasts: BroadcastItem[];
  }>(GET_BROADCASTS, { fetchPolicy: "cache-and-network" });
  const broadcasts = data?.getBroadcasts || [];
  const isSending = broadcasts.some((b) => b.status === "SENDING");

  // Yuborish fonda ketadi — jarayon tugaguncha ro'yxatni yangilab turamiz
  useEffect(() => {
    if (!isSending) return;
    startPolling(3000);
    return () => stopPolling();
  }, [isSending, startPolling, stopPolling]);

  const { data: groupsData } = useQuery<{ getAllGroups: GroupOption[] }>(GET_ALL_GROUPS, {
    variables: { includeInactive: false },
  });
  const groups = groupsData?.getAllGroups || [];

  const [sendBroadcast, { loading }] = useMutation<{
    sendBroadcast: { total: number };
  }>(SEND_BROADCAST, {
    onError: (e) => toast.error(e.message || "Xatolik yuz berdi"),
  });

  const removeMedia = () => {
    if (media) URL.revokeObjectURL(media.previewUrl);
    setMedia(null);
  };

  const handleMediaUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`${API_BASE}/broadcast/media`, {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.mediaFileId) {
        const msg = Array.isArray(json.message) ? json.message[0] : json.message;
        toast.error(res.status === 413 ? "Fayl hajmi 50 MB dan oshmasligi kerak" : msg || "Fayl yuklanmadi");
        return;
      }
      removeMedia();
      setMedia({
        mediaType: json.mediaType,
        mediaFileId: json.mediaFileId,
        previewUrl: URL.createObjectURL(file),
      });
    } catch {
      toast.error("Fayl yuklanmadi");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Ctrl+V / Cmd+V bilan nusxalangan rasm yoki videoni qo'yish. Buferda fayl
  // bo'lmasa (oddiy matn) — odatdagidek matn qo'yiladi.
  const handlePaste = (e: React.ClipboardEvent) => {
    const file = Array.from(e.clipboardData.files).find((f) =>
      ACCEPTED_MEDIA_TYPES.includes(f.type)
    );
    if (!file) return;
    e.preventDefault();
    if (!uploading) handleMediaUpload(file);
  };

  const send = async (target: string) => {
    const result = await sendBroadcast({
      variables: {
        input: {
          message,
          audience: target,
          groupId: target === "GROUP" ? groupId : undefined,
          mediaType: media?.mediaType,
          mediaFileId: media?.mediaFileId,
        },
      },
    });
    const total = result.data?.sendBroadcast.total;
    if (total === undefined) return;

    if (target === "ME") {
      toast.success("Sinov xabari Telegramingizga yuborildi");
    } else {
      toast.success(`E'lon ${total} ta foydalanuvchiga yuborilmoqda`);
      setMessage("");
      removeMedia();
    }
    refetch();
  };

  const maxLength = media ? MAX_CAPTION_LENGTH : MAX_TEXT_LENGTH;
  const hasContent =
    (message.trim().length > 0 || media !== null) && message.length <= maxLength && !uploading;
  const canSend = hasContent && (audience !== "GROUP" || groupId !== "") && !loading;

  const selectedGroupName = groups.find((g) => g.id === groupId)?.groupName;
  const audienceText =
    audience === "GROUP" ? `"${selectedGroupName}" guruhi a'zolari` : audienceLabels[audience];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Botga e'lon</h1>
        <p className="text-muted-foreground text-sm">
          Xabar bot orqali Telegram akkaunti bog'langan foydalanuvchilarga yuboriladi
        </p>
      </div>

      <div
        className="bg-background rounded-2xl border border-border p-5 mb-8 space-y-4"
        onPaste={handlePaste}
      >
        <div>
          <label className="text-sm font-medium mb-1.5 block">
            {media ? "Izoh (ixtiyoriy)" : "E'lon matni *"}
          </label>
          <textarea
            rows={8}
            className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background resize-y"
            placeholder="Hurmatli o'quvchilar! ... (rasmni shu yerga Ctrl+V bilan qo'yish mumkin)"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <p
            className={`text-xs mt-1 text-right ${
              message.length > maxLength ? "text-red-600" : "text-muted-foreground"
            }`}
          >
            {message.length} / {maxLength}
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_MEDIA_TYPES.join(",")}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleMediaUpload(file);
            }}
          />
          {media ? (
            <div className="relative inline-block">
              {media.mediaType === "PHOTO" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={media.previewUrl} alt="" className="max-h-56 rounded-xl border border-border" />
              ) : (
                <video src={media.previewUrl} controls className="max-h-56 rounded-xl border border-border" />
              )}
              <button
                onClick={removeMedia}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80"
                title="Olib tashlash"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-dashed border-border text-sm text-muted-foreground hover:bg-muted transition-colors disabled:opacity-50"
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
              {uploading ? "Yuklanmoqda..." : "Rasm yoki video qo'shish"}
            </button>
          )}
          <p className="text-xs text-muted-foreground mt-1.5">
            Rasmni nusxalab (Ctrl+V / ⌘V) ham qo'yish mumkin. Rasm 10 MB, video (MP4) 50 MB gacha. Qalin yozuv yoki havola kerak bo'lsa,
            e'lonni botda /elon buyrug'i orqali yuboring.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Kimga *</label>
            <select
              className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
            >
              <option value="ALL">{audienceLabels.ALL}</option>
              <option value="STUDENTS">{audienceLabels.STUDENTS}</option>
              <option value="TEACHERS">{audienceLabels.TEACHERS}</option>
              <option value="GROUP">Bitta guruh a'zolari</option>
            </select>
          </div>

          {audience === "GROUP" && (
            <div>
              <label className="text-sm font-medium mb-1.5 block">Guruh *</label>
              <select
                className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background"
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
              >
                <option value="">Guruhni tanlang</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.groupName} ({g.memberCount} a'zo)
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3 justify-end">
          <button
            onClick={() => send("ME")}
            disabled={!hasContent || loading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50"
          >
            <FlaskConical className="w-4 h-4" />
            Avval o'zimga sinab ko'rish
          </button>
          <button
            onClick={() => setConfirmOpen(true)}
            disabled={!canSend || isSending}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            Yuborish
          </button>
        </div>
        {isSending && (
          <p className="text-xs text-muted-foreground text-right">
            Oldingi e'lon yuborilib bo'lgach, yangisini yuborish mumkin
          </p>
        )}
      </div>

      <h2 className="font-semibold mb-3">Oxirgi e'lonlar</h2>
      {broadcasts.length === 0 ? (
        <div className="bg-background rounded-2xl border border-border p-12 text-center text-muted-foreground">
          <p>Hali e'lon yuborilmagan</p>
        </div>
      ) : (
        <div className="space-y-3">
          {broadcasts.map((b) => {
            const done = b.sent + b.failed;
            const percent = b.total ? Math.round((done / b.total) * 100) : 0;
            return (
              <div key={b.id} className="bg-background rounded-2xl border border-border p-5">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className="font-semibold text-sm">
                    {b.audience === "GROUP" ? `Guruh: ${b.groupName}` : audienceLabels[b.audience]}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[b.status]}`}
                  >
                    {statusLabels[b.status]}
                  </span>
                  {b.mediaType && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground">
                      {b.mediaType === "PHOTO" ? (
                        <ImageIcon className="w-3 h-3" />
                      ) : (
                        <Video className="w-3 h-3" />
                      )}
                      {b.mediaType === "PHOTO" ? "Rasm" : "Video"}
                    </span>
                  )}
                  <span className="text-xs text-muted-foreground ml-auto">
                    {new Date(b.createdAt).toLocaleString("uz-UZ")}
                  </span>
                </div>

                {b.message && (
                  <p className="text-sm text-muted-foreground whitespace-pre-line line-clamp-4 mb-3">
                    {b.message}
                  </p>
                )}

                {b.status === "SENDING" && (
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden mb-2">
                    <div className="h-full bg-primary transition-all" style={{ width: `${percent}%` }} />
                  </div>
                )}

                <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <span>Jami: {b.total}</span>
                  <span className="text-green-700">Yetkazildi: {b.sent}</span>
                  {b.failed > 0 && (
                    <span className="text-red-600" title="Botni bloklagan yoki /start bosmagan">
                      Yetkazilmadi: {b.failed}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={confirmOpen}
        title="E'lonni yuborasizmi?"
        description={`Xabar ${audienceText} ga yuboriladi. Yuborilgan xabarni qaytarib bo'lmaydi.`}
        confirmLabel="Ha, yuborish"
        danger={false}
        onConfirm={() => {
          setConfirmOpen(false);
          send(audience);
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
