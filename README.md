# lit-tokai-2025-hackathon-d-message-post

現役メンターから卒業メンターへの音声メッセージシステム（モノレポ構成）

**LIT東海2025ハッカソン**プロジェクト  
現役メンターが今年卒業するメンターに向けた感謝の音声メッセージを送るエモーショナルなシステムです。

## 技術スタック

- **フロントエンド**: Next.js 14, TypeScript, React 18
- **バックエンド**: Express, TypeScript, Drizzle ORM
- **データベース**: PostgreSQL
- **コンテナ**: Docker, Docker Compose
- **音声処理**: リアルタイム音声ストリーミング機能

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

### フロントエンドページ
- `/` - ホームページ
- `/mentors/[id]` - 特定メンターの音声メッセージページ
- `/admin` - 管理画面（メンター管理・メッセージ管理）

## API エンドポイント

### メンター関連
- `GET /api/mentors` - メンター一覧の取得
- `POST /api/mentors` - 新規メンターの作成
- `GET /api/mentors/:id` - 特定メンターの取得

### メッセージ関連
- `GET /api/messages` - メッセージ一覧の取得
- `POST /api/messages` - 新規メッセージの作成
- `GET /api/messages/mentor/:mentorId` - 特定メンター宛てのメッセージ取得

### 音声ストリーミング関連
- `POST /api/audio/stream/start` - 音声ストリーミング開始
- `POST /api/audio/stream/chunk` - 音声チャンクアップロード
- `POST /api/audio/stream/end` - 音声ストリーミング終了

### システム
- `GET /api/health` - ヘルスチェック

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

## システム構成

### データベーススキーマ

#### mentors テーブル
- `id` - メンターID（主キー）
- `name` - メンター名
- `photo_url` - プロフィール画像URL
- `course` - コース名（Unityゲームプログラミングコース等）
- `created_at` - 作成日時
- `updated_at` - 更新日時

#### messages テーブル
- `id` - メッセージID（主キー）
- `mentor_id` - 受信メンターID（外部キー）
- `audio_file_path` - 音声ファイルパス
- `original_filename` - 元のファイル名
- `duration` - 音声の長さ（秒）
- `file_size` - ファイルサイズ（バイト）
- `sender_info` - 送信者情報（現役メンター名など）
- `status` - ステータス（streaming/completed/failed）
- `streaming_session_id` - ストリーミングセッションID
- `chunk_count` - チャンク数
- `recorded_at` - 録音日時
- `uploaded_at` - アップロード日時