# lit-tokai-2025-hackathon-d-message-post

シンプルなメッセージ投稿アプリケーション（モノレポ構成）

## 技術スタック

- **フロントエンド**: Next.js 14, TypeScript, React 18
- **バックエンド**: Express, TypeScript, Drizzle ORM
- **データベース**: PostgreSQL
- **コンテナ**: Docker, Docker Compose

## セットアップ

### 開発環境の起動

```bash
# 依存関係のインストール
cd backend && npm install
cd ../frontend && npm install

# Docker環境の起動
docker-compose up -d
```

### 本番環境へのデプロイ

```bash
# Dockerイメージのビルドと起動
docker-compose up --build -d
```

## アクセス

- フロントエンド: http://localhost:3000
- バックエンドAPI: http://localhost:3001
- データベース: localhost:5432

## API エンドポイント

- `GET /api/posts` - 投稿一覧の取得
- `POST /api/posts` - 新規投稿の作成
- `GET /api/users` - ユーザー一覧の取得
- `POST /api/users` - 新規ユーザーの作成

## 開発コマンド

### バックエンド
```bash
cd backend
npm run dev        # 開発サーバー起動
npm run build      # ビルド
npm run db:push    # DBスキーマの反映
npm run db:studio  # Drizzle Studio起動
```

### フロントエンド
```bash
cd frontend
npm run dev    # 開発サーバー起動
npm run build  # ビルド
npm run start  # 本番サーバー起動
```