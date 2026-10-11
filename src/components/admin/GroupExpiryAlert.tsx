"use client";

import Link from "next/link";
import { AlertTriangle, CalendarClock } from "lucide-react";
import {
  GROUP_EXPIRY_ALERT_DAYS,
  describeGroupEndStatus,
  formatDate,
  getGroupEndStatus,
  needsAttention,
  type GroupEndStatus,
} from "@/lib/groupDuration";

interface AlertGroup {
  id: string;
  groupName: string;
  endDate?: string | null;
}

interface Props {
  groups: AlertGroup[];
  now: number;
  // Berilsa — har bir qatorda "Uzaytirish" tugmasi (guruhlar sahifasi);
  // berilmasa — guruhlar sahifasiga havola (dashboard)
  onExtend?: (group: AlertGroup) => void;
}

// Avval tugaganlar, so'ng eng kam kun qolganlar, oxirida sanasi yo'qlar
function sortKey(status: GroupEndStatus): number {
  if (status.kind === "ended") return -1;
  if (status.kind === "soon") return status.daysLeft;
  return GROUP_EXPIRY_ALERT_DAYS + 1;
}

export default function GroupExpiryAlert({ groups, now, onExtend }: Props) {
  const items = groups
    .map((group) => ({ group, status: getGroupEndStatus(group, now) }))
    .filter(({ status }) => needsAttention(status))
    .sort((a, b) => sortKey(a.status) - sortKey(b.status));

  if (items.length === 0) return null;

  const hasEnded = items.some(({ status }) => status.kind === "ended");

  return (
    <div
      className={`rounded-2xl border p-4 mb-6 ${
        hasEnded ? "border-red-200 bg-red-50" : "border-amber-200 bg-amber-50"
      }`}
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          className={`w-5 h-5 shrink-0 mt-0.5 ${hasEnded ? "text-red-600" : "text-amber-600"}`}
        />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-gray-900">
            {items.length} ta guruh muddatiga e&apos;tibor bering
          </p>
          <p className="text-xs text-gray-600 mt-0.5">
            Kurs davom etsa, tugash sanasini uzaytiring — a&apos;zolarning kirish huquqi ham
            avtomatik uzayadi.
          </p>

          <ul className="mt-3 divide-y divide-black/5">
            {items.map(({ group, status }) => (
              <li key={group.id} className="flex items-center gap-3 py-2 text-sm">
                <CalendarClock className="w-4 h-4 text-gray-500 shrink-0" />
                <span className="font-medium text-gray-900 truncate">{group.groupName}</span>
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${
                    status.kind === "ended"
                      ? "bg-red-100 text-red-700"
                      : status.kind === "soon"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {describeGroupEndStatus(status)}
                </span>
                {group.endDate && (
                  <span className="text-xs text-gray-500 shrink-0 hidden sm:inline">
                    {formatDate(group.endDate)}
                  </span>
                )}
                <span className="flex-1" />
                {onExtend ? (
                  <button
                    onClick={() => onExtend(group)}
                    className="text-xs font-medium px-3 py-1.5 rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors shrink-0"
                  >
                    {status.kind === "no-date" ? "Sana belgilash" : "Uzaytirish"}
                  </button>
                ) : null}
              </li>
            ))}
          </ul>

          {!onExtend && (
            <Link
              href="/admin/groups"
              className="inline-block mt-2 text-xs font-medium text-primary hover:underline"
            >
              Guruhlarga o&apos;tish →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
