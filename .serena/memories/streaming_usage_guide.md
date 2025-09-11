# Streaming機能の使い方ガイド

## 概要
このプロジェクトには2つの主要なストリーミング機能があります：
1. **一般的なストリーミング** - フロントエンド（ブラウザ）向け
2. **ESP32ストリーミング** - ESP32デバイス向け

## 1. 一般的なストリーミング（ブラウザ向け）

### API エンドポイント
- `POST /api/messages/start-streaming` - ストリーミング開始
- `PUT /api/messages/:messageId/chunk` - チャンク追加
- `PATCH /api/messages/:messageId/finalize` - ストリーミング完了
- `DELETE /api/messages/:messageId/stream` - ストリーミングキャンセル
- `GET /api/messages/streaming/status/:sessionId` - ストリーミング状況確認
- `GET /api/messages/streaming/active` - アクティブセッション一覧

### 使用フロー
```javascript
// 1. ストリーミング開始
const startResponse = await fetch('/api/messages/start-streaming', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ mentorId: 1 })
});
const { messageId, sessionId } = await startResponse.json();

// 2. チャンク送信（録音データを順次送信）
const formData = new FormData();
formData.append('audioChunk', audioBlob);
formData.append('sessionId', sessionId);

await fetch(`/api/messages/${messageId}/chunk`, {
  method: 'PUT',
  body: formData
});

// 3. ストリーミング完了
await fetch(`/api/messages/${messageId}/finalize`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    sessionId, 
    clientRecordingDuration: recordingDuration 
  })
});
```

## 2. ESP32ストリーミング

### API エンドポイント
- `POST /api/audio/esp32/upload` - 直接WAVアップロード（non-streaming）
- `POST /api/audio/esp32/stream/start` - ストリーミングセッション開始
- `POST /api/audio/esp32/stream/chunk/:sessionId` - WAVチャンク送信
- `POST /api/audio/esp32/stream/finalize/:sessionId` - ストリーミング完了
- `DELETE /api/audio/esp32/stream/cancel/:sessionId` - ストリーミングキャンセル
- `GET /api/audio/esp32/stream/status/:sessionId` - ストリーミング状況確認

### ESP32での使用方法

#### A. 直接アップロード（小さなファイル用）
```cpp
// Content-Type: audio/wav でWAVファイルを直接送信
WiFiClient client;
client.connect(server, port);
client.printf("POST /api/audio/esp32/upload?mentor_id=1 HTTP/1.1\r\n");
client.printf("Host: %s\r\n", server);
client.printf("Content-Type: audio/wav\r\n");
client.printf("Content-Length: %ld\r\n", fileSize);
client.print("\r\n");

// WAVデータを送信
client.write(wavData, wavSize);
```

#### B. ストリーミングアップロード（大きなファイル用）
```cpp
// 1. セッション開始
String startUrl = "/api/audio/esp32/stream/start?mentor_id=1";
HTTPClient http;
http.begin(startUrl);
http.POST("");
String sessionId = extractSessionId(http.getString());

// 2. チャンク送信
const size_t chunkSize = 8192; // 8KB chunks
for (size_t offset = 0; offset < totalSize; offset += chunkSize) {
  size_t currentChunkSize = min(chunkSize, totalSize - offset);
  bool isLastChunk = (offset + currentChunkSize >= totalSize);
  
  String chunkUrl = "/api/audio/esp32/stream/chunk/" + sessionId;
  http.begin(chunkUrl);
  http.addHeader("Content-Type", "audio/wav");
  http.addHeader("X-Last-Chunk", isLastChunk ? "true" : "false");
  
  http.POST(wavData + offset, currentChunkSize);
}

// 3. ストリーミング完了
String finalizeUrl = "/api/audio/esp32/stream/finalize/" + sessionId;
http.begin(finalizeUrl);
http.POST("");
```

### curlでのテスト例

#### 直接アップロード
```bash
curl -X POST \
  -H "Content-Type: audio/wav" \
  --data-binary @audio.wav \
  "http://localhost:3001/api/audio/esp32/upload?mentor_id=1"
```

#### ストリーミングアップロード
```bash
# テストスクリプト実行
./backend/test-esp32-streaming.sh
```

## 3. 主な違い

| 機能 | 一般ストリーミング | ESP32ストリーミング |
|------|------------------|-------------------|
| 対象デバイス | ブラウザ/フロントエンド | ESP32/IoTデバイス |
| データ形式 | multipart/form-data | raw binary (audio/wav) |
| チャンクサイズ | 可変 | 固定（8KB推奨） |
| セッション管理 | messageId + sessionId | sessionId のみ |
| DB統合 | フル統合 | オプション（オフライン対応） |
| 最後チャンク識別 | 明示的finalize呼び出し | X-Last-Chunk ヘッダー |

## 4. 設定とミドルウェア

### Express設定（app.ts）
```typescript
// ESP32用raw bodyパーサー
app.use('/api/audio/esp32/upload', express.raw({
  type: 'audio/wav',
  limit: '50mb'
}));

app.use('/api/audio/esp32/stream/chunk', express.raw({
  type: 'audio/wav', 
  limit: '10mb'
}));

// 一般ストリーミング用（multipart対応）
app.use('/api/messages', streamingUploadMiddleware);
```

## 5. エラーハンドリング

### 共通エラー
- 400: 必須パラメータ不足
- 404: セッション/メッセージが見つからない
- 500: サーバー内部エラー

### ESP32特有のエラー
- WAVファイル形式不正（RIFF/WAVEヘッダーチェック）
- チャンクサイズ制限超過（10MB）
- セッション有効期限切れ

## 6. パフォーマンス考慮事項

### ESP32
- チャンクサイズ: 8KB推奨（ESP32のRAM制限考慮）
- 同時セッション: 最大5セッション
- タイムアウト: 30分

### 一般ストリーミング
- チャンクサイズ: 1MB推奨
- 同時セッション: 制限なし
- クライアント録音時間トラッキング対応