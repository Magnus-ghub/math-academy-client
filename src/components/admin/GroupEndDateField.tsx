"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { toDateInputValue } from "@/lib/groupDuration";

interface Props {
  value: string; // "YYYY-MM-DD"
  onChange: (date: string) => void;
}

export default function GroupEndDateField({ value, onChange }: Props) {
  // Kalendarda bugungi kundan oldingi sanalarni tanlab bo'lmaydi
  const [minDate] = useState(() => toDateInputValue(Date.now()));
  return (
    <div>
      <label className="text-sm font-medium mb-1.5 block">Tugash sanasi *</label>
      <Input
        type="date"
        min={minDate}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <p className="text-xs text-muted-foreground mt-1.5">
        Barcha a&apos;zolarning kirish huquqi shu kuni (23:59 gacha) tugaydi. Sanani istalgan
        vaqtda o&apos;zgartirish mumkin — mavjud a&apos;zolar ham yangi sanaga o&apos;tadi.
      </p>
    </div>
  );
}
