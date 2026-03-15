import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useTodos } from "@/hooks/useTodos";

describe("useTodos", () => {
  describe("addTodo", () => {
    it("テキストを指定するとTodoが追加される", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("新しいタスク"); });
      expect(result.current.allTodos).toHaveLength(1);
      expect(result.current.allTodos[0].text).toBe("新しいタスク");
      expect(result.current.allTodos[0].completed).toBe(false);
    });

    it("空文字・空白のみのテキストは追加されない", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo(""); });
      act(() => { result.current.addTodo("   "); });
      expect(result.current.allTodos).toHaveLength(0);
    });

    it("追加されたTodoは先頭に挿入される", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("タスク1"); });
      act(() => { result.current.addTodo("タスク2"); });
      expect(result.current.allTodos[0].text).toBe("タスク2");
      expect(result.current.allTodos[1].text).toBe("タスク1");
    });

    it("追加時にテキストの前後の空白がトリムされる", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("  スペースあり  "); });
      expect(result.current.allTodos[0].text).toBe("スペースあり");
    });
  });

  describe("toggleTodo", () => {
    it("未完了Todoを完了に切り替えられる", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("タスク"); });
      const id = result.current.allTodos[0].id;
      act(() => { result.current.toggleTodo(id); });
      expect(result.current.allTodos[0].completed).toBe(true);
    });

    it("完了Todoを未完了に戻せる", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("タスク"); });
      const id = result.current.allTodos[0].id;
      act(() => { result.current.toggleTodo(id); });
      act(() => { result.current.toggleTodo(id); });
      expect(result.current.allTodos[0].completed).toBe(false);
    });
  });

  describe("editTodo", () => {
    it("Todoのテキストを更新できる", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("元のタスク"); });
      const id = result.current.allTodos[0].id;
      act(() => { result.current.editTodo(id, "更新後のタスク"); });
      expect(result.current.allTodos[0].text).toBe("更新後のタスク");
    });

    it("空文字では更新されない", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("元のタスク"); });
      const id = result.current.allTodos[0].id;
      act(() => { result.current.editTodo(id, "   "); });
      expect(result.current.allTodos[0].text).toBe("元のタスク");
    });
  });

  describe("deleteTodo", () => {
    it("指定したIDのTodoが削除される", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("タスク1"); });
      act(() => { result.current.addTodo("タスク2"); });
      const id = result.current.allTodos[0].id;
      act(() => { result.current.deleteTodo(id); });
      expect(result.current.allTodos).toHaveLength(1);
      expect(result.current.allTodos[0].id).not.toBe(id);
    });
  });

  describe("clearCompleted", () => {
    it("完了済みTodoのみ削除され、未完了は残る", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("未完了タスク"); });
      act(() => { result.current.addTodo("完了タスク"); });
      const completedId = result.current.allTodos[0].id;
      act(() => { result.current.toggleTodo(completedId); });
      act(() => { result.current.clearCompleted(); });
      expect(result.current.allTodos).toHaveLength(1);
      expect(result.current.allTodos[0].text).toBe("未完了タスク");
    });
  });

  describe("updateDetail", () => {
    it("詳細・工数・日付フィールドを更新できる", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("タスク"); });
      const id = result.current.allTodos[0].id;
      act(() => {
        result.current.updateDetail(id, {
          detail: "詳細メモ",
          workload: 3,
          plannedStartDate: "2026-03-01",
          plannedEndDate: "2026-03-10",
        });
      });
      const todo = result.current.allTodos[0];
      expect(todo.detail).toBe("詳細メモ");
      expect(todo.workload).toBe(3);
      expect(todo.plannedStartDate).toBe("2026-03-01");
      expect(todo.plannedEndDate).toBe("2026-03-10");
    });
  });

  describe("フィルター", () => {
    it("activeフィルターは未完了タスクのみ返す", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("未完了"); });
      act(() => { result.current.addTodo("完了"); });
      const completedId = result.current.allTodos[0].id;
      act(() => { result.current.toggleTodo(completedId); });
      act(() => { result.current.setFilter("active"); });
      expect(result.current.todos.every((t) => !t.completed)).toBe(true);
    });

    it("completedフィルターは完了済みタスクのみ返す", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("未完了"); });
      act(() => { result.current.addTodo("完了"); });
      const completedId = result.current.allTodos[0].id;
      act(() => { result.current.toggleTodo(completedId); });
      act(() => { result.current.setFilter("completed"); });
      expect(result.current.todos.every((t) => t.completed)).toBe(true);
    });

    it("フィルター中もtotalCountは全件数を返す", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("未完了"); });
      act(() => { result.current.addTodo("完了"); });
      const completedId = result.current.allTodos[0].id;
      act(() => { result.current.toggleTodo(completedId); });
      act(() => { result.current.setFilter("active"); });
      expect(result.current.todos).toHaveLength(1);
      expect(result.current.totalCount).toBe(2);
    });
  });

  describe("件数カウント", () => {
    it("activeCount は未完了タスクの件数を返す", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("タスク1"); });
      act(() => { result.current.addTodo("タスク2"); });
      act(() => { result.current.addTodo("タスク3"); });
      const id = result.current.allTodos[0].id;
      act(() => { result.current.toggleTodo(id); });
      expect(result.current.activeCount).toBe(2);
      expect(result.current.completedCount).toBe(1);
    });
  });

  describe("localStorage永続化", () => {
    it("Todoを追加するとlocalStorageに保存される", async () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("保存タスク"); });
      const stored = JSON.parse(localStorage.getItem("todos") ?? "[]");
      expect(stored).toHaveLength(1);
      expect(stored[0].text).toBe("保存タスク");
    });

    it("localStorageに保存済みデータがあれば初期表示で読み込まれる", () => {
      const saved = [
        { id: "saved-1", text: "保存済みタスク", completed: false, createdAt: Date.now() },
      ];
      localStorage.setItem("todos", JSON.stringify(saved));
      const { result } = renderHook(() => useTodos());
      expect(result.current.allTodos[0].text).toBe("保存済みタスク");
    });
  });
});
