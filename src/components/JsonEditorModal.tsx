"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Todo } from "@/types/todo";
import { ImportMode, useJsonIO } from "@/hooks/useJsonIO";
import { validateTodoJson } from "@/utils/todoSchema";

type Tab = "export" | "import" | "edit";

interface Props {
  todos: Todo[];
  setTodos: (todos: Todo[] | ((prev: Todo[]) => Todo[])) => void;
  onClose: () => void;
}

const IMPORT_MODES: { value: ImportMode; label: string; desc: string }[] = [
  { value: "overwrite", label: "上書き", desc: "既存データをすべて置き換えます" },
  { value: "merge",     label: "マージ", desc: "同一 ID は既存を優先し、新規 ID のみ追加します" },
  { value: "append",    label: "追加",   desc: "既存データはそのまま末尾に追加します" },
];

export default function JsonEditorModal({ todos, setTodos, onClose }: Props) {
  const [tab, setTab] = useState<Tab>("export");
  const [importMode, setImportMode] = useState<ImportMode>("merge");
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [importSuccess, setImportSuccess] = useState(false);
  const [editText, setEditText] = useState("");
  const [editErrors, setEditErrors] = useState<string[]>([]);
  const [editSaved, setEditSaved] = useState(false);
  const backdropRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { exportJson, importJson } = useJsonIO(todos, setTodos);

  // 編集タブを開いたときに最新 JSON を反映
  useEffect(() => {
    if (tab === "edit") {
      setEditText(JSON.stringify(todos, null, 2));
      setEditErrors([]);
      setEditSaved(false);
    }
  }, [tab, todos]);

  useEffect(() => {
    const handler = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === backdropRef.current) onClose();
  };

  // ---- インポート ----
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const raw = ev.target?.result as string;
      const result = validateTodoJson(raw);
      if (!result.valid) {
        setImportErrors(result.errors);
        setImportSuccess(false);
      } else {
        importJson(result.data!, importMode);
        setImportErrors([]);
        setImportSuccess(true);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // ---- 直接編集 ----
  const handleEditSave = () => {
    const result = validateTodoJson(editText);
    if (!result.valid) {
      setEditErrors(result.errors);
      setEditSaved(false);
      return;
    }
    setTodos(result.data!);
    setEditErrors([]);
    setEditSaved(true);
  };

  const tabClass = (t: Tab) =>
    `px-4 py-2 text-sm font-medium border-b-2 transition ${
      tab === t
        ? "border-blue-500 text-blue-600 dark:text-blue-400"
        : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
    }`;

  return (
    <div
      ref={backdropRef}
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm"
    >
      <div className="flex w-full max-w-xl flex-col rounded-xl bg-white shadow-xl dark:bg-gray-800" style={{ maxHeight: "90vh" }}>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 dark:border-gray-700">
          <h2 className="text-base font-semibold text-gray-800 dark:text-gray-100">JSON 編集</h2>
          <button
            onClick={onClose}
            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700"
            aria-label="閉じる"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 px-6 dark:border-gray-700">
          <button className={tabClass("export")} onClick={() => setTab("export")}>エクスポート</button>
          <button className={tabClass("import")} onClick={() => setTab("import")}>インポート</button>
          <button className={tabClass("edit")}   onClick={() => setTab("edit")}>直接編集</button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5 flex-1">

          {/* ---- エクスポート ---- */}
          {tab === "export" && (
            <div className="flex flex-col gap-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                現在の Todo データ（{todos.length} 件）を JSON ファイルとしてダウンロードします。
              </p>
              <pre className="max-h-64 overflow-auto rounded-lg bg-gray-50 p-3 text-xs text-gray-700 dark:bg-gray-900 dark:text-gray-300">
                {JSON.stringify(todos, null, 2)}
              </pre>
              <button
                onClick={() => { exportJson(); }}
                className="self-start rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-600"
              >
                ダウンロード
              </button>
            </div>
          )}

          {/* ---- インポート ---- */}
          {tab === "import" && (
            <div className="flex flex-col gap-5">
              {/* インポートモード */}
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">インポートモード</p>
                <div className="flex flex-col gap-2">
                  {IMPORT_MODES.map((m) => (
                    <label key={m.value} className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 p-3 transition hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700">
                      <input
                        type="radio"
                        name="importMode"
                        value={m.value}
                        checked={importMode === m.value}
                        onChange={() => { setImportMode(m.value); setImportSuccess(false); setImportErrors([]); }}
                        className="mt-0.5 accent-blue-500"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{m.label}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{m.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* ファイル選択 */}
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">JSON ファイルを選択</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileChange}
                  className="text-sm text-gray-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-blue-600 hover:file:bg-blue-100 dark:text-gray-400 dark:file:bg-blue-900/30 dark:file:text-blue-400"
                />
              </div>

              {importErrors.length > 0 && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-900/20">
                  <p className="mb-1 text-sm font-medium text-red-600 dark:text-red-400">バリデーションエラー</p>
                  <ul className="list-inside list-disc space-y-0.5">
                    {importErrors.map((e, i) => (
                      <li key={i} className="text-xs text-red-500 dark:text-red-400">{e}</li>
                    ))}
                  </ul>
                </div>
              )}
              {importSuccess && (
                <div className="rounded-lg border border-green-200 bg-green-50 p-3 dark:border-green-800 dark:bg-green-900/20">
                  <p className="text-sm text-green-600 dark:text-green-400">インポートが完了しました</p>
                </div>
              )}
            </div>
          )}

          {/* ---- 直接編集 ---- */}
          {tab === "edit" && (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                JSON を直接編集して保存できます。保存前にバリデーションが実行されます。
              </p>
              <textarea
                value={editText}
                onChange={(e) => { setEditText(e.target.value); setEditErrors([]); setEditSaved(false); }}
                spellCheck={false}
                className="h-72 resize-none rounded-lg border border-gray-200 px-3 py-2 font-mono text-xs outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-300 dark:focus:border-blue-500"
              />
              {editErrors.length > 0 && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-900/20">
                  <p className="mb-1 text-sm font-medium text-red-600 dark:text-red-400">バリデーションエラー</p>
                  <ul className="list-inside list-disc space-y-0.5">
                    {editErrors.map((e, i) => (
                      <li key={i} className="text-xs text-red-500 dark:text-red-400">{e}</li>
                    ))}
                  </ul>
                </div>
              )}
              {editSaved && (
                <div className="rounded-lg border border-green-200 bg-green-50 p-3 dark:border-green-800 dark:bg-green-900/20">
                  <p className="text-sm text-green-600 dark:text-green-400">保存しました</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 border-t border-gray-100 px-6 py-4 dark:border-gray-700">
          <button
            onClick={onClose}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700"
          >
            閉じる
          </button>
          {tab === "edit" && (
            <button
              onClick={handleEditSave}
              className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-600"
            >
              保存
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
