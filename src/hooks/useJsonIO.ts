"use client";

import { useCallback } from "react";
import { Todo } from "@/types/todo";

export type ImportMode = "overwrite" | "merge" | "append";

export function useJsonIO(
  todos: Todo[],
  setTodos: (todos: Todo[] | ((prev: Todo[]) => Todo[])) => void
) {
  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(todos, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `todos-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [todos]);

  const importJson = useCallback(
    (incoming: Todo[], mode: ImportMode) => {
      setTodos((prev) => {
        if (mode === "overwrite") return incoming;
        if (mode === "append") return [...prev, ...incoming];
        // merge: 既存 ID は既存優先、新規 ID のみ追加
        const existingIds = new Set(prev.map((t) => t.id));
        const newItems = incoming.filter((t) => !existingIds.has(t.id));
        return [...prev, ...newItems];
      });
    },
    [setTodos]
  );

  return { exportJson, importJson };
}
