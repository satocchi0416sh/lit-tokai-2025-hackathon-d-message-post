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

### 音声ストリーミング関連（ブラウザ向け）
- `POST /api/messages/start-streaming` - 音声ストリーミング開始
- `PUT /api/messages/:messageId/chunk` - 音声チャンクアップロード
- `PATCH /api/messages/:messageId/finalize` - 音声ストリーミング終了

### ESP32向け音声ストリーミング関連
- `POST /api/audio/esp32/stream/start?mentor_id={mentorId}` - ESP32ストリーミング開始
- `POST /api/audio/esp32/stream/chunk/:sessionId` - ESP32音声チャンクアップロード（Content-Type: audio/wav）
- `POST /api/audio/esp32/stream/finalize/:sessionId` - ESP32ストリーミング終了
- `DELETE /api/audio/esp32/stream/cancel/:sessionId` - ESP32ストリーミングキャンセル
- `GET /api/audio/esp32/stream/status/:sessionId` - ESP32ストリーミング状況確認
- `POST /api/audio/esp32/upload?mentor_id={mentorId}` - ESP32直接WAVアップロード（非ストリーミング）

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

### ハードウェアシステム（ESP32）

本システムはESP32ベースの郵便ポスト型デバイスを使用して音声メッセージを録音・送信します。

#### ハードウェア構成
- **マイコン**: ESP32
- **音声入力**: I2Sマイク（サンプリングレート: 16kHz, 32bit）
- **NFCリーダー**: MFRC522（MIFARE 1K / NTAG対応）
- **ストレージ**: SDカード（WAVファイル保存）
- **操作**: ボタン押下中のみ録音
- **通信**: WiFi（HTTPS）

#### NFCタグへのURL登録

NFCタグにはNDEFフォーマットでURLレコードを書き込みます。ESP32はこのURLからメンターIDを抽出します。

**URL形式**:
```
https://api-message-post.harutiro.net/mentors/{mentorId}
```
または
```
https://www.api-message-post.harutiro.net/mentors/{mentorId}
```

**URLパース方法**:
- ESP32はNFCタグからURLを読み取り、最後のスラッシュ（`/`）以降の文字列をメンターIDとして抽出します
- 例: `https://api-message-post.harutiro.net/mentors/123` → メンターID: `123`

**対応NFCタグ形式**:
- MIFARE 1K（セクタ1、NFC Forum Key認証）
- NTAG（MIFARE Ultralight）

**NDEF URLレコード仕様**:
- URIプレフィックス識別子:
  - `0x04`: `https://`
  - `0x02`: `https://www.`
  - `0x03`: `http://`
  - `0x01`: `http://www.`

#### サーバーへのデータ送信プロトコル

ESP32は音声データをストリーミング方式でサーバーに送信します。3段階のAPIエンドポイントを使用します。

**1. ストリーミング開始**
```
POST /api/audio/esp32/stream/start?mentor_id={mentorId}
Content-Type: application/json
Body: (空)

Response:
{
  "success": true,
  "data": {
    "sessionId": "uuid-string"
  }
}
```

**2. 音声チャンク送信**
```
POST /api/audio/esp32/stream/chunk/{sessionId}
Content-Type: audio/wav
Body: (WAVファイルのバイナリデータ、16KBチャンク)

Response:
{
  "success": true,
  "data": {
    "sessionId": "uuid-string",
    "chunkSize": 16384,
    "isLastChunk": false,
    "message": "Chunk received"
  }
}
```

**3. ストリーミング終了**
```
POST /api/audio/esp32/stream/finalize/{sessionId}
Content-Type: application/json
Body: (空)

Response:
{
  "success": true,
  "data": {
    "sessionId": "uuid-string",
    "filePath": "/path/to/file.wav",
    "filename": "uuid.wav",
    "fileSize": 123456,
    "duration": 5.5,
    "messageId": 123
  }
}
```

**通信仕様**:
- **プロトコル**: HTTPS（WiFiClientSecure使用）
- **音声形式**: WAV（PCM、16kHz、32bit、モノラル）
- **チャンクサイズ**: 16KB（16384バイト）
- **認証**: SSL/TLS証明書検証（Google Trust Services Root CA）

**処理フロー**:
1. NFCタグを読み取り、メンターIDを取得
2. ボタンを押している間、I2Sマイクから音声データを録音（SDカードにWAV形式で保存）
3. 録音終了後、ストリーミング開始APIを呼び出してセッションIDを取得
4. SDカードのWAVファイルを16KBチャンクに分割して順次送信
5. 全チャンク送信後、ストリーミング終了APIを呼び出してファイルを確定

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