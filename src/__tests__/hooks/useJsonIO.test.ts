import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useJsonIO } from "@/hooks/useJsonIO";
import { Todo } from "@/types/todo";

const makeTodo = (id: string, text: string): Todo => ({
  id,
  text,
  completed: false,
  createdAt: 1700000000000,
});

const existingTodos: Todo[] = [makeTodo("id-1", "既存タスク1"), makeTodo("id-2", "既存タスク2")];
const incomingTodos: Todo[] = [makeTodo("id-3", "新規タスク"), makeTodo("id-1", "重複タスク")];

describe("useJsonIO", () => {
  describe("importJson", () => {
    it("overwrite: 既存データをすべて新データで置き換える", () => {
      let todos = [...existingTodos];
      const setTodos = vi.fn((updater: Todo[] | ((p: Todo[]) => Todo[])) => {
        todos = typeof updater === "function" ? updater(todos) : updater;
      });
      const { result } = renderHook(() => useJsonIO(todos, setTodos));
      act(() => { result.current.importJson(incomingTodos, "overwrite"); });
      expect(todos).toEqual(incomingTodos);
    });

    it("append: 既存データの末尾にすべて追加する", () => {
      let todos = [...existingTodos];
      const setTodos = vi.fn((updater: Todo[] | ((p: Todo[]) => Todo[])) => {
        todos = typeof updater === "function" ? updater(todos) : updater;
      });
      const { result } = renderHook(() => useJsonIO(todos, setTodos));
      act(() => { result.current.importJson(incomingTodos, "append"); });
      expect(todos).toHaveLength(existingTodos.length + incomingTodos.length);
      expect(todos.slice(0, 2)).toEqual(existingTodos);
      expect(todos.slice(2)).toEqual(incomingTodos);
    });

    it("merge: 新規IDのみ追加し、既存IDは上書きしない", () => {
      let todos = [...existingTodos];
      const setTodos = vi.fn((updater: Todo[] | ((p: Todo[]) => Todo[])) => {
        todos = typeof updater === "function" ? updater(todos) : updater;
      });
      const { result } = renderHook(() => useJsonIO(todos, setTodos));
      act(() => { result.current.importJson(incomingTodos, "merge"); });
      // id-1 は既存優先なので追加されない、id-3 のみ追加
      expect(todos).toHaveLength(3);
      expect(todos.find((t) => t.id === "id-1")?.text).toBe("既存タスク1");
      expect(todos.find((t) => t.id === "id-3")?.text).toBe("新規タスク");
    });

    it("merge: 全データが既存IDと重複する場合は追加されない", () => {
      let todos = [...existingTodos];
      const setTodos = vi.fn((updater: Todo[] | ((p: Todo[]) => Todo[])) => {
        todos = typeof updater === "function" ? updater(todos) : updater;
      });
      const { result } = renderHook(() => useJsonIO(todos, setTodos));
      const allDuplicates = [makeTodo("id-1", "重複1"), makeTodo("id-2", "重複2")];
      act(() => { result.current.importJson(allDuplicates, "merge"); });
      expect(todos).toHaveLength(2);
    });
  });

  describe("exportJson", () => {
    it("exportJsonを呼ぶとaタグのclickが発火する", () => {
      vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:mock-url");
      vi.spyOn(URL, "revokeObjectURL").mockReturnValue(undefined);

      const setTodos = vi.fn();
      // renderHook を先に呼んでから createElement をモックする
      const { result } = renderHook(() => useJsonIO(existingTodos, setTodos));

      const mockClick = vi.fn();
      const mockAnchor = { href: "", download: "", click: mockClick };
      vi.spyOn(document, "createElement").mockReturnValueOnce(mockAnchor as unknown as HTMLElement);

      act(() => { result.current.exportJson(); });

      expect(mockClick).toHaveBeenCalled();
      vi.restoreAllMocks();
    });

    it("ダウンロードファイル名に今日の日付が含まれる", () => {
      vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:mock-url");
      vi.spyOn(URL, "revokeObjectURL").mockReturnValue(undefined);

      const setTodos = vi.fn();
      const { result } = renderHook(() => useJsonIO(existingTodos, setTodos));

      const mockAnchor = { href: "", download: "", click: vi.fn() };
      vi.spyOn(document, "createElement").mockReturnValueOnce(mockAnchor as unknown as HTMLElement);

      act(() => { result.current.exportJson(); });

      const today = new Date().toISOString().slice(0, 10);
      expect(mockAnchor.download).toBe(`todos-${today}.json`);
      vi.restoreAllMocks();
    });
  });
});
