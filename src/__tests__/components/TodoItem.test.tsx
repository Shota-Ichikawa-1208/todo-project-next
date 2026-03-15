import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoItem from "@/components/TodoItem";
import { Todo } from "@/types/todo";

const baseTodo: Todo = {
  id: "todo-1",
  text: "テストタスク",
  completed: false,
  createdAt: 1700000000000,
};

const defaultProps = {
  todo: baseTodo,
  onToggle: vi.fn(),
  onEdit: vi.fn(),
  onDelete: vi.fn(),
  onOpenDetail: vi.fn(),
};

describe("TodoItem", () => {
  describe("表示", () => {
    it("タスクのテキストが表示される", () => {
      render(<TodoItem {...defaultProps} />);
      expect(screen.getByText("テストタスク")).toBeInTheDocument();
    });

    it("未完了タスクのトグルボタンのaria-labelが「完了にする」", () => {
      render(<TodoItem {...defaultProps} />);
      expect(screen.getByRole("button", { name: "完了にする" })).toBeInTheDocument();
    });

    it("完了済みタスクのトグルボタンのaria-labelが「未完了に戻す」", () => {
      render(<TodoItem {...defaultProps} todo={{ ...baseTodo, completed: true }} />);
      expect(screen.getByRole("button", { name: "未完了に戻す" })).toBeInTheDocument();
    });

    it("workloadが設定されているとバッジが表示される", () => {
      render(<TodoItem {...defaultProps} todo={{ ...baseTodo, workload: 2.5 }} />);
      expect(screen.getByText("2.5h")).toBeInTheDocument();
    });

    it("plannedStartDateが設定されていると予定バッジが表示される", () => {
      render(<TodoItem {...defaultProps} todo={{ ...baseTodo, plannedStartDate: "2026-03-01" }} />);
      expect(screen.getByText(/予定:/)).toBeInTheDocument();
    });

    it("actualStartDateが設定されていると実績バッジが表示される", () => {
      render(<TodoItem {...defaultProps} todo={{ ...baseTodo, actualStartDate: "2026-03-02" }} />);
      expect(screen.getByText(/実績:/)).toBeInTheDocument();
    });

    it("detailが設定されていると「メモあり」バッジが表示される", () => {
      render(<TodoItem {...defaultProps} todo={{ ...baseTodo, detail: "詳細メモ" }} />);
      expect(screen.getByText("メモあり")).toBeInTheDocument();
    });

    it("バッジ情報が何もなければバッジ行は表示されない", () => {
      render(<TodoItem {...defaultProps} />);
      expect(screen.queryByText("メモあり")).not.toBeInTheDocument();
    });
  });

  describe("インタラクション", () => {
    it("トグルボタンをクリックするとonToggleがTodo IDで呼ばれる", async () => {
      const onToggle = vi.fn();
      render(<TodoItem {...defaultProps} onToggle={onToggle} />);
      await userEvent.click(screen.getByRole("button", { name: "完了にする" }));
      expect(onToggle).toHaveBeenCalledWith("todo-1");
    });

    it("削除ボタンをクリックするとonDeleteがTodo IDで呼ばれる", async () => {
      const onDelete = vi.fn();
      render(<TodoItem {...defaultProps} onDelete={onDelete} />);
      await userEvent.click(screen.getByRole("button", { name: "削除" }));
      expect(onDelete).toHaveBeenCalledWith("todo-1");
    });

    it("詳細ボタンをクリックするとonOpenDetailがTodo IDで呼ばれる", async () => {
      const onOpenDetail = vi.fn();
      render(<TodoItem {...defaultProps} onOpenDetail={onOpenDetail} />);
      await userEvent.click(screen.getByRole("button", { name: "詳細・工数" }));
      expect(onOpenDetail).toHaveBeenCalledWith("todo-1");
    });
  });

  describe("インライン編集", () => {
    it("テキストをダブルクリックすると編集モードになる", async () => {
      render(<TodoItem {...defaultProps} />);
      await userEvent.dblClick(screen.getByText("テストタスク"));
      expect(screen.getByDisplayValue("テストタスク")).toBeInTheDocument();
    });

    it("編集中にEnterを押すとonEditが新しいテキストで呼ばれる", async () => {
      const onEdit = vi.fn();
      render(<TodoItem {...defaultProps} onEdit={onEdit} />);
      await userEvent.dblClick(screen.getByText("テストタスク"));
      const input = screen.getByDisplayValue("テストタスク");
      await userEvent.clear(input);
      await userEvent.type(input, "編集後テキスト{Enter}");
      expect(onEdit).toHaveBeenCalledWith("todo-1", "編集後テキスト");
    });

    it("編集中にEscapeを押すとキャンセルされ元のテキストが表示される", async () => {
      render(<TodoItem {...defaultProps} />);
      await userEvent.dblClick(screen.getByText("テストタスク"));
      const input = screen.getByDisplayValue("テストタスク");
      await userEvent.clear(input);
      await userEvent.type(input, "キャンセルするテキスト");
      await userEvent.keyboard("{Escape}");
      expect(screen.getByText("テストタスク")).toBeInTheDocument();
    });
  });

  describe("日付フォーマット", () => {
    it("予定日が「YY/MM/DD」形式で表示される", () => {
      render(
        <TodoItem
          {...defaultProps}
          todo={{ ...baseTodo, plannedStartDate: "2026-03-15", plannedEndDate: "2026-03-20" }}
        />
      );
      expect(screen.getByText("予定: 26/03/15 〜 26/03/20")).toBeInTheDocument();
    });

    it("片方の予定日のみ設定されている場合は「?」が表示される", () => {
      render(
        <TodoItem {...defaultProps} todo={{ ...baseTodo, plannedStartDate: "2026-03-15" }} />
      );
      expect(screen.getByText("予定: 26/03/15 〜 ?")).toBeInTheDocument();
    });
  });
});
