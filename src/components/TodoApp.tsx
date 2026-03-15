"use client";

import { useState } from "react";
import { useTodos } from "@/hooks/useTodos";
import TodoInput from "./TodoInput";
import TodoItem from "./TodoItem";
import TodoFilter from "./TodoFilter";
import TodoDetailModal from "./TodoDetailModal";
import JsonEditorModal from "./JsonEditorModal";

export default function TodoApp() {
  const {
    todos,
    allTodos,
    setTodos,
    totalCount,
    filter,
    setFilter,
    addTodo,
    toggleTodo,
    editTodo,
    updateDetail,
    deleteTodo,
    clearCompleted,
    activeCount,
    completedCount,
  } = useTodos();

  const [detailTodoId, setDetailTodoId] = useState<string | null>(null);
  const [jsonEditorOpen, setJsonEditorOpen] = useState(false);
  const detailTodo = todos.find((t) => t.id === detailTodoId) ?? null;

  return (
    <>
      <div className="w-full max-w-lg">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Todo リスト</h1>
          <button
            onClick={() => setJsonEditorOpen(true)}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
            aria-label="JSON 編集"
            title="JSON 編集"
          >
            {"{ }"}
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <TodoInput onAdd={addTodo} />

          {totalCount > 0 && (
            <>
              <ul className="flex flex-col gap-2">
                {todos.map((todo) => (
                  <TodoItem
                    key={todo.id}
                    todo={todo}
                    onToggle={toggleTodo}
                    onEdit={editTodo}
                    onDelete={deleteTodo}
                    onOpenDetail={setDetailTodoId}
                  />
                ))}
                {todos.length === 0 && (
                  <p className="py-8 text-center text-sm text-gray-400 dark:text-gray-500">
                    該当するタスクがありません
                  </p>
                )}
              </ul>

              <TodoFilter
                filter={filter}
                onFilter={setFilter}
                activeCount={activeCount}
                completedCount={completedCount}
                onClearCompleted={clearCompleted}
              />
            </>
          )}
          {totalCount === 0 && (
            <p className="py-12 text-center text-sm text-gray-400 dark:text-gray-500">
              タスクがありません
            </p>
          )}
        </div>
      </div>

      {detailTodo && (
        <TodoDetailModal
          todo={detailTodo}
          onSave={updateDetail}
          onClose={() => setDetailTodoId(null)}
        />
      )}

      {jsonEditorOpen && (
        <JsonEditorModal
          todos={allTodos}
          setTodos={setTodos}
          onClose={() => setJsonEditorOpen(false)}
        />
      )}
    </>
  );
}
