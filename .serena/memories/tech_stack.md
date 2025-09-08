# 技術スタック詳細

## フロントエンド (frontend/)
- **フレームワーク**: Next.js 14.2.3
- **言語**: TypeScript 5.4.5
- **UI**: React 18.3.1
- **HTTP通信**: Axios 1.6.8
- **ビルド設定**: standalone出力（Docker最適化）
- **開発ツール**: ESLint

### 主要機能
- App Router使用
- クライアントサイドレンダリング
- 掲示板UI（投稿作成・一覧表示）

## バックエンド (backend/)
- **フレームワーク**: Express 4.18.3
- **言語**: TypeScript 5.4.3
- **ORM**: Drizzle ORM 0.29.4
- **DB**: PostgreSQL (postgres-js ドライバー)
- **開発ツール**: tsx (TypeScript実行), nodemon
- **CORS**: cors 2.8.5

### API エンドポイント
- `GET /api/posts` - 投稿一覧取得
- `POST /api/posts` - 新規投稿作成
- `GET /api/users` - ユーザー一覧取得  
- `POST /api/users` - 新規ユーザー作成

## データベーススキーマ
### users テーブル
- id: serial (PK)
- name: varchar(255)
- email: varchar(255) unique
- createdAt: timestamp
- updatedAt: timestamp

### posts テーブル
- id: serial (PK)
- title: varchar(255)
- content: text
- createdAt: timestamp
- updatedAt: timestamp

## Docker設定
- **PostgreSQL**: ポート5432
- **Backend API**: ポート3001
- **Frontend**: ポート3000
- **ヘルスチェック**: PostgreSQL readinessチェック付き
- **ボリューム**: postgres_data（永続化）