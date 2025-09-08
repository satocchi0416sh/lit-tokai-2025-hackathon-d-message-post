# プロジェクト構造 - 卒業メンターメッセージポスト

## プロジェクト名
lit-tokai-2025-hackathon-d-message-post

## 現在のディレクトリ構造

```
lit-tokai-2025-hackathon-d-message-post/
├── frontend/                 # Next.js フロントエンド
│   ├── src/
│   │   └── app/             # App Router
│   │       ├── layout.tsx   # ルートレイアウト
│   │       └── page.tsx     # メインページ（現在：サンプル掲示板）
│   ├── package.json         
│   ├── tsconfig.json        
│   ├── next.config.js       # standalone出力設定
│   ├── Dockerfile           
│   └── .gitignore          
│
├── backend/                  # Express バックエンドAPI
│   ├── src/
│   │   ├── db/
│   │   │   ├── schema.ts   # Drizzle ORMスキーマ（現在：users, posts）
│   │   │   └── index.ts    # DB接続設定
│   │   └── index.ts        # Expressサーバー
│   ├── package.json        
│   ├── tsconfig.json       
│   ├── drizzle.config.ts   
│   ├── .env               # DATABASE_URL, PORT
│   ├── Dockerfile         
│   └── .gitignore        
│
├── docker-compose.yml      # 3コンテナ構成（db, backend, frontend）
├── README.md              
└── .gitignore            

## 今後追加予定のディレクトリ

### フロントエンド
- src/app/mentors/          # メンター一覧ページ
- src/app/mentors/[id]/     # メンター詳細・メッセージ再生
- src/components/           # 共通コンポーネント
- src/lib/                  # ユーティリティ
- public/uploads/           # 音声ファイル（開発環境）

### バックエンド  
- src/routes/               # APIルート分離
- src/controllers/          # コントローラー層
- src/services/             # ビジネスロジック
- src/middleware/           # ミドルウェア（認証、ファイルアップロード等）
- uploads/                  # 音声ファイル保存先