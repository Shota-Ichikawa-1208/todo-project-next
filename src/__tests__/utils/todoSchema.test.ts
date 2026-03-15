import { describe, it, expect } from "vitest";
import { validateTodoJson } from "@/utils/todoSchema";

const validTodo = {
  id: "abc-1",
  text: "テストタスク",
  completed: false,
  createdAt: 1700000000000,
};

describe("validateTodoJson", () => {
  describe("正常系", () => {
    it("有効なTodo配列を検証できる", () => {
      const result = validateTodoJson(JSON.stringify([validTodo]));
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.data).toEqual([validTodo]);
    });

    it("空配列は有効", () => {
      const result = validateTodoJson("[]");
      expect(result.valid).toBe(true);
      expect(result.data).toEqual([]);
    });

    it("オプションフィールド（detail, workload, 日付）が含まれていても有効", () => {
      const todo = {
        ...validTodo,
        detail: "詳細メモ",
        workload: 2.5,
        plannedStartDate: "2026-03-01",
        plannedEndDate: "2026-03-10",
        actualStartDate: "2026-03-02",
        actualEndDate: "2026-03-09",
      };
      const result = validateTodoJson(JSON.stringify([todo]));
      expect(result.valid).toBe(true);
    });

    it("completed が true のTodoも有効", () => {
      const result = validateTodoJson(JSON.stringify([{ ...validTodo, completed: true }]));
      expect(result.valid).toBe(true);
    });
  });

  describe("JSON構文エラー", () => {
    it("不正なJSON文字列はエラーを返す", () => {
      const result = validateTodoJson("{invalid json}");
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toMatch(/JSON の構文エラー/);
    });
  });

  describe("スキーマエラー", () => {
    it("ルートが配列でない場合はエラー", () => {
      const result = validateTodoJson(JSON.stringify({ id: "1" }));
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("ルートは配列である必要があります");
    });

    it("要素がオブジェクトでない場合はエラー", () => {
      const result = validateTodoJson(JSON.stringify(["文字列要素"]));
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toMatch(/オブジェクトである必要があります/);
    });

    it("id が空文字の場合はエラー", () => {
      const result = validateTodoJson(JSON.stringify([{ ...validTodo, id: "" }]));
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toMatch(/id が不正です/);
    });

    it("id が数値の場合はエラー", () => {
      const result = validateTodoJson(JSON.stringify([{ ...validTodo, id: 123 }]));
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toMatch(/id が不正です/);
    });

    it("text が空文字（空白のみ）の場合はエラー", () => {
      const result = validateTodoJson(JSON.stringify([{ ...validTodo, text: "   " }]));
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toMatch(/text が不正です/);
    });

    it("completed が文字列の場合はエラー", () => {
      const result = validateTodoJson(JSON.stringify([{ ...validTodo, completed: "false" }]));
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toMatch(/completed は boolean/);
    });

    it("createdAt が文字列の場合はエラー", () => {
      const result = validateTodoJson(JSON.stringify([{ ...validTodo, createdAt: "2026-01-01" }]));
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toMatch(/createdAt は number/);
    });
  });

  describe("重複IDチェック", () => {
    it("同じIDが2つある場合はエラー", () => {
      const todos = [validTodo, { ...validTodo, text: "別タスク" }];
      const result = validateTodoJson(JSON.stringify(todos));
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toMatch(/重複しています/);
    });

    it("異なるIDは重複エラーにならない", () => {
      const todos = [validTodo, { ...validTodo, id: "abc-2", text: "別タスク" }];
      const result = validateTodoJson(JSON.stringify(todos));
      expect(result.valid).toBe(true);
    });
  });

  describe("複数エラーの同時検出", () => {
    it("複数フィールドが不正な場合はすべてのエラーを返す", () => {
      const broken = { id: "", text: "", completed: "yes", createdAt: "now" };
      const result = validateTodoJson(JSON.stringify([broken]));
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(1);
    });
  });
});
