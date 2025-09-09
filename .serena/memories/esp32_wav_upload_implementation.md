# ESP32 WAV直接アップロード実装

## 概要
ESP32から生のWAVバイナリを直接HTTPボディとして受信する実装を追加。multipart/form-dataではなく、シンプルな生バイナリ送信方式を採用。

## エンドポイント
- **POST /upload** - ESP32からの直接WAVバイナリアップロード
- **POST /upload/stream** - 将来のストリーミング拡張用（チャンク送信対応）

## 実装詳細

### ファイル構成
- `backend/src/controllers/esp32Controller.ts` - ESP32用コントローラー
- `backend/src/routes/esp32Routes.ts` - ルーティング定義
- `backend/src/app.ts` - Expressミドルウェア設定を追加

### 主要な変更点
1. Express.raw()ミドルウェアを使用してWAVバイナリを直接受信
2. Content-Type: audio/wavヘッダーでWAVデータを識別
3. WAVファイルのマジックナンバー検証（RIFF/WAVE）
4. ファイルサイズからdurationを推定（44.1kHz, 16bit, mono想定）

### ESP32側の送信方法
```cpp
WiFiClient client;
client.connect(server, port);
client.printf("POST /upload HTTP/1.1\r\n");
client.printf("Host: %s\r\n", server);
client.printf("Content-Type: audio/wav\r\n");
client.printf("Content-Length: %ld\r\n", fileSize);
client.print("Connection: close\r\n");
client.print("\r\n");

// WAVファイルをバッファ分割して送信
while (audioFile.available()) {
  size_t n = audioFile.read(buf, bufSize);
  client.write(buf, n);
}
```

### テスト方法
```bash
# テストスクリプトを実行
./backend/test-esp32-upload.sh

# または手動でcurlコマンド
curl -X POST \
  -H "Content-Type: audio/wav" \
  -H "Content-Length: $(wc -c < audio.wav)" \
  --data-binary @audio.wav \
  http://localhost:3001/upload?mentor_id=1
```

## 特徴
- **シンプル**: multipartパーサー不要、生バイナリ直送
- **効率的**: ESP32のRAM制限に優しいストリーミング送信
- **柔軟性**: クエリパラメータまたはヘッダーでメンターID指定可能
- **検証**: WAVファイル形式の妥当性チェック付き

## 注意事項
- 最大ファイルサイズは50MBに設定
- データベース未接続時はファイル保存のみ実行
- 保存先: `/backend/uploads/esp32_audio_{mentorId}_{timestamp}.wav`