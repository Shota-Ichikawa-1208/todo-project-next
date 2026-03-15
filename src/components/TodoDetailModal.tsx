"use client";

import { useState, useEffect, useRef } from "react";
import { Todo } from "@/types/todo";

interface Props {
  todo: Todo;
  onSave: (id: string, fields: Partial<Omit<Todo, "id" | "createdAt">>) => void;
  onClose: () => void;
}

function DateField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</label>
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-blue-500"
      />
    </div>
  );
}

export default function TodoDetailModal({ todo, onSave, onClose }: Props) {
  const [detail, setDetail] = useState(todo.detail ?? "");
  const [workloadStr, setWorkloadStr] = useState(
    todo.workload != null ? String(todo.workload) : ""
  );
  const [plannedStartDate, setPlannedStartDate] = useState(todo.plannedStartDate ?? "");
  const [plannedEndDate, setPlannedEndDate] = useState(todo.plannedEndDate ?? "");
  const [actualStartDate, setActualStartDate] = useState(todo.actualStartDate ?? "");
  const [actualEndDate, setActualEndDate] = useState(todo.actualEndDate ?? "");
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleSave = () => {
    const parsed = parseFloat(workloadStr);
    const workload = workloadStr !== "" && !isNaN(parsed) ? parsed : undefined;
    onSave(todo.id, {
      detail,
      workload,
      plannedStartDate: plannedStartDate || undefined,
      plannedEndDate: plannedEndDate || undefined,
      actualStartDate: actualStartDate || undefined,
      actualEndDate: actualEndDate || undefined,
    });
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === backdropRef.current) onClose();
  };

  return (
    <div
      ref={backdropRef}
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg rounded-xl bg-white shadow-xl dark:bg-gray-800">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-6 py-4 dark:border-gray-700">
          <h2 className="text-base font-semibold leading-snug text-gray-800 dark:text-gray-100">
            {todo.text}
          </h2>
          <button
            onClick={onClose}
            className="shrink-0 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700"
            aria-label="閉じる"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-col gap-5 px-6 py-5">

          {/* 工数 */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              工数（時間）
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                step="0.5"
                value={workloadStr}
                onChange={(e) => setWorkloadStr(e.target.value)}
                placeholder="例: 2.5"
                className="w-32 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-blue-500"
              />
              <span className="text-sm text-gray-500 dark:text-gray-400">時間</span>
            </div>
          </div>

          {/* 予定日 */}
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">予定日</p>
            <div className="grid grid-cols-2 gap-3">
              <DateField label="開始予定" value={plannedStartDate} onChange={setPlannedStartDate} />
              <DateField label="終了予定" value={plannedEndDate} onChange={setPlannedEndDate} />
            </div>
          </div>

          {/* 実績日 */}
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">実績日</p>
            <div className="grid grid-cols-2 gap-3">
              <DateField label="実開始日" value={actualStartDate} onChange={setActualStartDate} />
              <DateField label="実終了日" value={actualEndDate} onChange={setActualEndDate} />
            </div>
          </div>

          {/* 詳細メモ */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              詳細メモ
            </label>
            <textarea
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="タスクの詳細を入力..."
              rows={4}
              className="resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-blue-500"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 border-t border-gray-100 px-6 py-4 dark:border-gray-700">
          <button
            onClick={onClose}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700"
          >
            キャンセル
          </button>
          <button
            onClick={handleSave}
            className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-600"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
}
