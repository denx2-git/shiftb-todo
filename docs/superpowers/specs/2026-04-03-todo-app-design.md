# 認証認可付き Todo 管理アプリ 設計ドキュメント

Date: 2026-04-03

## 概要

Supabase Auth による認証認可付きの Todo 管理アプリ。ユーザーごとに自分の Todo のみ閲覧・操作可能。

## 技術スタック

- **Frontend**: TypeScript, React, Next.js (App Router), TailwindCSS
- **Backend/BaaS**: Supabase (Auth + PostgreSQL + RLS)
- **Supabase クライアント**: `@supabase/ssr`（SSR対応・公式推奨）
- **デプロイ**: Vercel

## アーキテクチャ

```
Next.js App Router (Vercel)
├── middleware.ts
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── login/page.tsx
│   └── todos/page.tsx
├── components/
│   ├── TodoForm.tsx
│   ├── TodoList.tsx
│   └── TodoItem.tsx
└── lib/
    ├── supabase/
    │   ├── client.ts      ← ブラウザ用
    │   ├── server.ts      ← サーバー用 (cookies)
    │   └── middleware.ts  ← middleware用
    └── types.ts
```

## データベース設計

テーブル: `public.todos`

| カラム | 型 | 備考 |
|---|---|---|
| id | uuid | PK, gen_random_uuid() |
| user_id | uuid | FK → auth.users(id), NOT NULL |
| title | text | NOT NULL |
| is_completed | boolean | DEFAULT false |
| created_at | timestamptz | DEFAULT now() |

RLS ポリシー（SELECT / INSERT / UPDATE / DELETE）: `auth.uid() = user_id` で制御。

## 画面構成

### `/login`
- ログイン/新規登録をトグルで切り替え（同一ページ）
- メールアドレス入力・パスワード入力・送信ボタン
- エラー時はフォーム内にメッセージ表示
- 認証済みユーザーがアクセスすると `/todos` へリダイレクト

### `/todos`
- ログアウトボタン
- Todo 追加フォーム（タイトル入力 + 追加ボタン）
- Todo 一覧（完了チェックボックス + タイトル + 削除ボタン）
- 未認証ユーザーがアクセスすると `/login` へリダイレクト

### `/`（ルート）
- セッション有無に応じて `/todos` または `/login` へリダイレクト

## コンポーネント設計

| コンポーネント | 種別 | 責務 |
|---|---|---|
| `app/todos/page.tsx` | Server Component | 初期 Todo 一覧・認証ユーザー取得 |
| `components/TodoForm.tsx` | Client Component | タイトル入力・INSERT |
| `components/TodoList.tsx` | Client Component | 一覧表示・TodoItem へのデータ渡し |
| `components/TodoItem.tsx` | Client Component | 完了切替 (UPDATE)・削除 (DELETE) |

## データフロー

### 認証フロー
1. `/login` でフォーム送信 → Supabase Auth (Email/Password)
2. 成功時: Cookie にセッション保存 → `middleware.ts` が検知 → `/todos` へリダイレクト
3. ログアウト: Cookie クリア → `/login` へリダイレクト

### Todo フロー
1. `todos/page.tsx`（Server）がサーバー側クライアントで初期データ取得（RLS 適用）
2. `TodoList` (Client) にデータを props で渡す
3. 追加・更新・削除はブラウザ用クライアントから直接 Supabase を呼び出し
4. 操作後に `router.refresh()` で Server Component を再取得

## ミドルウェア仕様

`middleware.ts` はすべてのリクエストで実行:
- 未認証 + 保護ルート（`/todos`）→ `/login` へリダイレクト
- 認証済み + `/login` → `/todos` へリダイレクト
- Cookie のセッション更新（`@supabase/ssr` の `updateSession`）

## Supabase クライアント設定

環境変数（Vercel に設定）:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

3種のクライアント:
- `lib/supabase/client.ts`: `createBrowserClient` （Client Component 用）
- `lib/supabase/server.ts`: `createServerClient` + `cookies()` （Server Component・Route Handler 用）
- `lib/supabase/middleware.ts`: `createServerClient` + Request/Response Cookie （middleware 用）

## セキュリティ

- RLS 必須（すべての CRUD 操作を `auth.uid() = user_id` で制限）
- anon key のみ使用（service role key は使わない）
- `user_id` はクライアントから送らず、RLS で `auth.uid()` を強制

## UI 仕様

- シンプル・中央寄せレイアウト
- 最大幅 `max-w-md`
- カード UI（`bg-white rounded-lg shadow`）
- モダンな余白設計（Tailwind spacing utilities）
