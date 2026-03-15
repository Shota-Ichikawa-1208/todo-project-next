import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoInput from "@/components/TodoInput";

describe("TodoInput", () => {
  it("入力フィールドと追加ボタンが表示される", () => {
    render(<TodoInput onAdd={vi.fn()} />);
    expect(screen.getByPlaceholderText("タスクを入力して Enter...")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "追加" })).toBeInTheDocument();
  });

  it("Enterキーを押すとonAddが入力値で呼ばれる", async () => {
    const onAdd = vi.fn();
    render(<TodoInput onAdd={onAdd} />);
    const input = screen.getByPlaceholderText("タスクを入力して Enter...");
    await userEvent.type(input, "新しいタスク{Enter}");
    expect(onAdd).toHaveBeenCalledWith("新しいタスク");
  });

  it("追加ボタンをクリックするとonAddが入力値で呼ばれる", async () => {
    const onAdd = vi.fn();
    render(<TodoInput onAdd={onAdd} />);
    const input = screen.getByPlaceholderText("タスクを入力して Enter...");
    await userEvent.type(input, "ボタンで追加");
    await userEvent.click(screen.getByRole("button", { name: "追加" }));
    expect(onAdd).toHaveBeenCalledWith("ボタンで追加");
  });

  it("Enter後に入力フィールドが空になる", async () => {
    render(<TodoInput onAdd={vi.fn()} />);
    const input = screen.getByPlaceholderText("タスクを入力して Enter...");
    await userEvent.type(input, "タスク{Enter}");
    expect(input).toHaveValue("");
  });

  it("追加ボタンクリック後に入力フィールドが空になる", async () => {
    render(<TodoInput onAdd={vi.fn()} />);
    const input = screen.getByPlaceholderText("タスクを入力して Enter...");
    await userEvent.type(input, "タスク");
    await userEvent.click(screen.getByRole("button", { name: "追加" }));
    expect(input).toHaveValue("");
  });

  it("Enterキー以外のキーではonAddは呼ばれない", async () => {
    const onAdd = vi.fn();
    render(<TodoInput onAdd={onAdd} />);
    const input = screen.getByPlaceholderText("タスクを入力して Enter...");
    await userEvent.type(input, "タスク");
    await userEvent.keyboard("{Tab}");
    expect(onAdd).not.toHaveBeenCalled();
  });
});
