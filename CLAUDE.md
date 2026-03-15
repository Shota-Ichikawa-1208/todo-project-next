# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # 開発サーバー起動 (http://localhost:3000)
npm run build    # プロダクションビルド
npm run lint     # ESLint 実行
npx tsc --noEmit # 型チェック（テストの代わりに使用）
```

## Architecture

Next.js 16 App Router + TypeScript + Tailwind CSS v4。サーバーサイドは持たず、データはすべて `localStorage` に永続化される。

### 状態管理

`useTodos` がすべての Todo 状態を保持する唯一のストア。フィルター済みの `todos` と全件の `allTodos` を両方返す。**フィルターバーの表示判定は `filteredTodos.length` ではなく `totalCount`（全件数）で行う**こと（フィルター結果が0件のときにフィルターバーごと消えるバグを防ぐため）。

`JsonEditorModal` は `allTodos` と `setTodos` を直接受け取り、`useTodos` の内部状態を外から書き換える。

### データモデル

```ts
interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  detail?: string;           // 詳細メモ
  workload?: number;         // 工数（時間）
  plannedStartDate?: string; // YYYY-MM-DD
  plannedEndDate?: string;
  actualStartDate?: string;
  actualEndDate?: string;
}
```

### コンポーネント構成

- `TodoApp` — ルート。モーダル開閉状態を管理し、`useTodos` を保持
- `TodoDetailModal` — 詳細・工数・予定日・実績日の編集
- `JsonEditorModal` — JSON のエクスポート / インポート / 直接編集（バリデーションは `utils/todoSchema.ts`）
- `useJsonIO` — エクスポート（Blob ダウンロード）とインポート（上書き / マージ / 追加モード）のロジック

## Deployment

Vercel にデプロイ済み: https://todo-project-next.vercel.app/
`main` ブランチへのプッシュで自動デプロイ。

### テストコード作成時の厳守事項

#### 絶対に守ってください！！！
#### テストコードの品質
- テストは必ず実際の機能を検証すること
- 'expect(true).toBe(true)'のような意味のないアーサーションは絶対に書かない
- 各テストケースは具体的な入力と期待される出力を検証すること
- モックは必要最小限にとどめ、実際の動作に近い形でテストすること

#### ハードコーディングの禁止
- テストを通過させるためだけのハードコーディングは絶対に禁止
- 本番コードに'if(testMode)'のような条件分岐を入れない
- テスト用の特別な値（マジックナンバー）を本番コードに埋め込まない
- 環境変数や設定ファイルを使用して、テスト環境と本番環境を適切に分離する

#### テスト実装の原則
- テストが失敗する状態から始めること（Red-Green-Refactor）
- 境界地、異常系、エラーケースも必ずテストすること
- カバレッジだけでなく、実際の品質を重要視すること
- テストケース名は何をテストしているか明確に記述すること

#### 実装前の確認
- 機能仕様を正しく理解してからテストを書くこと
- 不明な点があれば、仮実装でなく、ユーザーに確認すること


