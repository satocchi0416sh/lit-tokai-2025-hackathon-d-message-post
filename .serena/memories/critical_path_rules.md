# 重要：パス管理の絶対ルール

## Docker Volumeマウント時の注意事項
- **絶対に間違えてはいけない**: docker-compose.ymlでvolumesを設定する際、相対パスの起点を正確に把握すること
- docker-compose.ymlはプロジェクトルート（/Users/satoyoshi/WebApps/lit-tokai-2025-hackathon-d-message-post/）にある
- backendディレクトリは既にプロジェクトルート直下にある
- 正しい記述: `./backend/uploads:/app/uploads`
- 間違った記述: `./backend/backend/uploads:/app/uploads` ← これは絶対にNG！

## ディレクトリ構造
```
/Users/satoyoshi/WebApps/lit-tokai-2025-hackathon-d-message-post/
├── docker-compose.yml
├── backend/
│   ├── src/
│   ├── uploads/  ← ここにアップロードファイルを保存
│   └── ...
└── frontend/
```

## 失敗の教訓
- パスを変更する前に必ず現在のディレクトリ構造を確認する
- 相対パスを書く時は起点となるファイルの位置を明確に意識する
- backend/backend/のような重複パスは明らかにおかしいので絶対に作らない