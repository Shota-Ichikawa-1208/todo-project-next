import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoDetailModal from "@/components/TodoDetailModal";
import { Todo } from "@/types/todo";

const baseTodo: Todo = {
  id: "todo-1",
  text: "詳細テストタスク",
  completed: false,
  createdAt: 1700000000000,
};

const defaultProps = {
  todo: baseTodo,
  onSave: vi.fn(),
  onClose: vi.fn(),
};

describe("TodoDetailModal", () => {
  describe("表示", () => {
    it("タスク名がヘッダーに表示される", () => {
      render(<TodoDetailModal {...defaultProps} />);
      expect(screen.getByRole("heading", { name: "詳細テストタスク" })).toBeInTheDocument();
    });

    it("保存済みの工数が入力欄に初期表示される", () => {
      render(<TodoDetailModal {...defaultProps} todo={{ ...baseTodo, workload: 3.5 }} />);
      expect(screen.getByDisplayValue("3.5")).toBeInTheDocument();
    });

    it("保存済みの詳細メモがテキストエリアに初期表示される", () => {
      render(<TodoDetailModal {...defaultProps} todo={{ ...baseTodo, detail: "保存済みメモ" }} />);
      expect(screen.getByDisplayValue("保存済みメモ")).toBeInTheDocument();
    });

    it("保存済みの予定日が日付入力欄に初期表示される", () => {
      render(
        <TodoDetailModal
          {...defaultProps}
          todo={{ ...baseTodo, plannedStartDate: "2026-03-01", plannedEndDate: "2026-03-31" }}
        />
      );
      expect(screen.getByDisplayValue("2026-03-01")).toBeInTheDocument();
      expect(screen.getByDisplayValue("2026-03-31")).toBeInTheDocument();
    });
  });

  describe("クローズ動作", () => {
    it("閉じるボタンをクリックするとonCloseが呼ばれる", async () => {
      const onClose = vi.fn();
      render(<TodoDetailModal {...defaultProps} onClose={onClose} />);
      await userEvent.click(screen.getByRole("button", { name: "閉じる" }));
      expect(onClose).toHaveBeenCalled();
    });

    it("キャンセルボタンをクリックするとonCloseが呼ばれる", async () => {
      const onClose = vi.fn();
      render(<TodoDetailModal {...defaultProps} onClose={onClose} />);
      await userEvent.click(screen.getByRole("button", { name: "キャンセル" }));
      expect(onClose).toHaveBeenCalled();
    });

    it("Escapeキーを押すとonCloseが呼ばれる", async () => {
      const onClose = vi.fn();
      render(<TodoDetailModal {...defaultProps} onClose={onClose} />);
      await userEvent.keyboard("{Escape}");
      expect(onClose).toHaveBeenCalled();
    });
  });

  describe("保存動作", () => {
    it("工数を入力して保存するとonSaveに数値で渡される", async () => {
      const onSave = vi.fn();
      render(<TodoDetailModal {...defaultProps} onSave={onSave} />);
      await userEvent.type(screen.getByPlaceholderText("例: 2.5"), "4");
      await userEvent.click(screen.getByRole("button", { name: "保存" }));
      expect(onSave).toHaveBeenCalledWith(
        "todo-1",
        expect.objectContaining({ workload: 4 })
      );
    });

    it("工数を空にして保存するとonSaveにworkload: undefinedが渡される", async () => {
      const onSave = vi.fn();
      render(<TodoDetailModal {...defaultProps} todo={{ ...baseTodo, workload: 2 }} onSave={onSave} />);
      await userEvent.clear(screen.getByDisplayValue("2"));
      await userEvent.click(screen.getByRole("button", { name: "保存" }));
      expect(onSave).toHaveBeenCalledWith(
        "todo-1",
        expect.objectContaining({ workload: undefined })
      );
    });

    it("詳細メモを入力して保存するとonSaveに文字列で渡される", async () => {
      const onSave = vi.fn();
      render(<TodoDetailModal {...defaultProps} onSave={onSave} />);
      await userEvent.type(screen.getByPlaceholderText("タスクの詳細を入力..."), "新しいメモ");
      await userEvent.click(screen.getByRole("button", { name: "保存" }));
      expect(onSave).toHaveBeenCalledWith(
        "todo-1",
        expect.objectContaining({ detail: "新しいメモ" })
      );
    });

    it("空の日付フィールドはonSaveにundefinedで渡される", async () => {
      const onSave = vi.fn();
      render(<TodoDetailModal {...defaultProps} onSave={onSave} />);
      await userEvent.click(screen.getByRole("button", { name: "保存" }));
      expect(onSave).toHaveBeenCalledWith(
        "todo-1",
        expect.objectContaining({
          plannedStartDate: undefined,
          plannedEndDate: undefined,
          actualStartDate: undefined,
          actualEndDate: undefined,
        })
      );
    });

    it("保存するとonCloseが呼ばれる", async () => {
      const onClose = vi.fn();
      render(<TodoDetailModal {...defaultProps} onClose={onClose} />);
      await userEvent.click(screen.getByRole("button", { name: "保存" }));
      expect(onClose).toHaveBeenCalled();
    });
  });
});
