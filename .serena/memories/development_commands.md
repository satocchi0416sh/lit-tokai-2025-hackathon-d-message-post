# 開発コマンド一覧

## 初期セットアップ
```bash
# 依存関係のインストール
cd backend && npm install
cd ../frontend && npm install
```

## Docker操作
```bash
# 全サービス起動（ビルド付き）
docker-compose up --build -d

# 全サービス起動（ビルド無し）
docker-compose up -d

# 全サービス停止
docker-compose down

# ログ確認
docker-compose logs -f [service_name]

# 個別サービス再起動
docker-compose restart [backend|frontend|db]
```

## バックエンド開発
```bash
cd backend

# 開発サーバー起動（ホットリロード付き）
npm run dev

# TypeScriptビルド
npm run build

# 本番サーバー起動
npm start

# Drizzle ORM関連
npm run db:generate  # マイグレーション生成
npm run db:push     # スキーマをDBに反映
npm run db:studio   # Drizzle Studio起動（DB GUI）
```

## フロントエンド開発
```bash
cd frontend

# 開発サーバー起動
npm run dev

# プロダクションビルド
npm run build

# 本番サーバー起動
npm start

# Lintチェック
npm run lint
```

## アクセスURL
- フロントエンド: http://localhost:3000
- バックエンドAPI: http://localhost:3001
- PostgreSQL: localhost:5432
  - ユーザー: postgres
  - パスワード: postgres
  - データベース: myapp