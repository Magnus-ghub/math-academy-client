"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import TelegramChatPicker from "@/components/admin/TelegramChatPicker";
import GroupEndDateField from "@/components/admin/GroupEndDateField";
import { endOfDayIso, toDateInputValue } from "@/lib/groupDuration";
import { UPDATE_GROUP } from "@/lib/graphql/group";
import { toast } from "sonner";

interface Props {
  group: {
    id: string;
    groupName: string;
    groupDesc?: string;
    endDate?: string | null;
    telegramChatId?: string;
  };
  onClose: () => void;
  onSuccess: () => void;
}

export default function EditGroupModal({ group, onClose, onSuccess }: Props) {
  const initialEndDate = group.endDate ? toDateInputValue(group.endDate) : "";
  const [form, setForm] = useState({
    groupName: group.groupName,
    groupDesc: group.groupDesc ?? "",
    endDate: initialEndDate,
    telegramChatId: group.telegramChatId ?? "",
  });

  const [updateGroup, { loading }] = useMutation(UPDATE_GROUP, {
    onCompleted: () => {
      onSuccess();
      onClose();
      toast.success("Guruh yangilandi!");
    },
    onError: (e) => {
      toast.error(e.message || "Xatolik yuz berdi");
    },
  });

  const handleSubmit = () => {
    updateGroup({
      variables: {
        groupId: group.id,
        input: {
          groupName: form.groupName,
          groupDesc: form.groupDesc,
          telegramChatId: form.telegramChatId,
          // Sana faqat o'zgartirilganda yuboriladi — muddati o'tgan guruhning
          // nomini tahrirlashda eski (o'tgan) sana rad etilmasligi uchun
          ...(form.endDate !== initialEndDate && { endDate: endOfDayIso(form.endDate) }),
        },
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-background rounded-2xl border border-border p-6 w-full max-w-lg mx-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-bold text-lg">Guruhni tahrirlash</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Guruh nomi *</label>
            <Input
              placeholder="DTM 2026 - 1-guruh"
              value={form.groupName}
              onChange={(e) => setForm({ ...form, groupName: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Telegram kanal / guruh *</label>
            <TelegramChatPicker
              value={form.telegramChatId}
              currentChatId={group.telegramChatId}
              onChange={(chatId) => setForm({ ...form, telegramChatId: chatId })}
            />
          </div>
          <GroupEndDateField
            value={form.endDate}
            onChange={(endDate) => setForm({ ...form, endDate })}
          />
          <div>
            <label className="text-sm font-medium mb-1.5 block">Tavsif</label>
            <Input
              placeholder="Guruh haqida..."
              value={form.groupDesc}
              onChange={(e) => setForm({ ...form, groupDesc: e.target.value })}
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={handleSubmit}
            disabled={loading || !form.groupName || !form.endDate}
            className="flex-1 bg-primary text-white py-2.5 rounded-xl text-sm font-medium hover:bg-primary/90 disabled:opacity-40 transition-colors"
          >
            {loading ? "Saqlanmoqda..." : "Saqlash"}
          </button>
          <button
            onClick={onClose}
            className="flex-1 border border-border py-2.5 rounded-xl text-sm font-medium hover:bg-muted transition-colors"
          >
            Bekor qilish
          </button>
        </div>
      </div>
    </div>
  );
}
