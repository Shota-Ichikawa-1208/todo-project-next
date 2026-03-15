import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoFilter from "@/components/TodoFilter";

const defaultProps = {
  filter: "all" as const,
  onFilter: vi.fn(),
  activeCount: 3,
  completedCount: 0,
  onClearCompleted: vi.fn(),
};

describe("TodoFilter", () => {
  it("未完了件数が正しく表示される", () => {
    render(<TodoFilter {...defaultProps} activeCount={5} />);
    expect(screen.getByText("5 件残り")).toBeInTheDocument();
  });

  it("3つのフィルターボタンが表示される", () => {
    render(<TodoFilter {...defaultProps} />);
    expect(screen.getByRole("button", { name: "すべて" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "未完了" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "完了済み" })).toBeInTheDocument();
  });

  it("「すべて」ボタンをクリックするとonFilterが'all'で呼ばれる", async () => {
    const onFilter = vi.fn();
    render(<TodoFilter {...defaultProps} onFilter={onFilter} filter="active" />);
    await userEvent.click(screen.getByRole("button", { name: "すべて" }));
    expect(onFilter).toHaveBeenCalledWith("all");
  });

  it("「未完了」ボタンをクリックするとonFilterが'active'で呼ばれる", async () => {
    const onFilter = vi.fn();
    render(<TodoFilter {...defaultProps} onFilter={onFilter} />);
    await userEvent.click(screen.getByRole("button", { name: "未完了" }));
    expect(onFilter).toHaveBeenCalledWith("active");
  });

  it("「完了済み」ボタンをクリックするとonFilterが'completed'で呼ばれる", async () => {
    const onFilter = vi.fn();
    render(<TodoFilter {...defaultProps} onFilter={onFilter} />);
    await userEvent.click(screen.getByRole("button", { name: "完了済み" }));
    expect(onFilter).toHaveBeenCalledWith("completed");
  });

  it("completedCount が 0 のときは「完了済みを削除」ボタンが表示されない", () => {
    render(<TodoFilter {...defaultProps} completedCount={0} />);
    expect(screen.queryByText("完了済みを削除")).not.toBeInTheDocument();
  });

  it("completedCount が 1 以上のときは「完了済みを削除」ボタンが表示される", () => {
    render(<TodoFilter {...defaultProps} completedCount={2} />);
    expect(screen.getByText("完了済みを削除")).toBeInTheDocument();
  });

  it("「完了済みを削除」をクリックするとonClearCompletedが呼ばれる", async () => {
    const onClearCompleted = vi.fn();
    render(<TodoFilter {...defaultProps} completedCount={1} onClearCompleted={onClearCompleted} />);
    await userEvent.click(screen.getByText("完了済みを削除"));
    expect(onClearCompleted).toHaveBeenCalled();
  });
});
