import { Todo } from "@/types/todo";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  data?: Todo[];
}

export function validateTodoJson(raw: string): ValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    return { valid: false, errors: [`JSON の構文エラー: ${(e as Error).message}`] };
  }

  if (!Array.isArray(parsed)) {
    return { valid: false, errors: ["ルートは配列である必要があります"] };
  }

  const errors: string[] = [];
  const ids = new Set<string>();

  for (let i = 0; i < parsed.length; i++) {
    const item = parsed[i] as Record<string, unknown>;
    const prefix = `[${i}]`;

    if (typeof item !== "object" || item === null) {
      errors.push(`${prefix} オブジェクトである必要があります`);
      continue;
    }
    if (typeof item.id !== "string" || !item.id) {
      errors.push(`${prefix} id が不正です`);
    } else if (ids.has(item.id)) {
      errors.push(`${prefix} id "${item.id}" が重複しています`);
    } else {
      ids.add(item.id);
    }
    if (typeof item.text !== "string" || !item.text.trim()) {
      errors.push(`${prefix} text が不正です`);
    }
    if (typeof item.completed !== "boolean") {
      errors.push(`${prefix} completed は boolean である必要があります`);
    }
    if (typeof item.createdAt !== "number") {
      errors.push(`${prefix} createdAt は number である必要があります`);
    }
  }

  if (errors.length > 0) return { valid: false, errors };
  return { valid: true, errors: [], data: parsed as Todo[] };
}
