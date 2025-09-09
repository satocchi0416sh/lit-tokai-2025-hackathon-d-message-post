# DB記録先行型音声ストリーミングアーキテクチャ

## 概要
現在のセッションベースアプローチを、DB記録先行型アーキテクチャに移行することで、障害耐性・可観測性・管理性を大幅に向上させる。

## 現在 vs 提案アーキテクチャ

### 現在のアーキテクチャ（セッションベース）
1. `POST /api/audio/stream-start` → セッションID生成
2. `POST /api/audio/stream-chunk` → チャンクをメモリに蓄積
3. `POST /api/audio/stream-complete` → ファイル結合 & DB保存

### 提案アーキテクチャ（DB記録先行型）
1. `POST /api/messages` → DB にエントリ作成（audio_file_path = null）
2. `POST /api/messages/{id}/stream-chunk` → チャンクを蓄積
3. `POST /api/messages/{id}/finalize` → ファイル結合 & パス更新

## スキーマ変更
```sql
ALTER TABLE messages ADD COLUMN status VARCHAR(20) DEFAULT 'completed';
ALTER TABLE messages ADD COLUMN streaming_session_id VARCHAR(100);
ALTER TABLE messages ADD COLUMN chunk_count INTEGER DEFAULT 0;
ALTER TABLE messages ADD COLUMN total_size INTEGER DEFAULT 0;
```

## 主要な優位性
1. **データ整合性**: 録音開始時点でDB記録
2. **障害耐性**: サーバー再起動でも進行状況保持
3. **可観測性**: 管理画面で進行中録音を監視可能
4. **段階的コミット**: Progressive Commitment戦略

## 実装戦略
ハイブリッドアプローチ（DB記録先行 + メモリキャッシュ併用）により段階的移行を実現。

## RESTful API設計
- `POST /api/messages` - 新規作成
- `PUT /api/messages/{id}/chunk` - チャンク追加
- `PATCH /api/messages/{id}/finalize` - 完了処理
- `DELETE /api/messages/{id}` - 失敗時削除

## クリーンアップ戦略
定期的な orphaned records の自動削除機能を実装。