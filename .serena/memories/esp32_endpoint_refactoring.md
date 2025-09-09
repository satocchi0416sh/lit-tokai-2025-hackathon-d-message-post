# ESP32エンドポイント命名規則の統一

## 実施した修正

### 🔍 既存APIパターン分析
```
/api/mentors/              # RESTfulリソース
/api/messages/             # RESTfulリソース  
/api/audio/messages/*      # 音声ストリーミング（新方式）
/api/audio/stream-*        # 音声ストリーミング（旧方式）
/api/health               # システム系
```

### ❌ 修正前の問題
```
/upload          # /api/パターンに従っていない
/upload/stream   # 他のAPIと一貫性がない
```

### ✅ 修正後の統一された命名
```
/api/audio/esp32/upload   # ESP32からの直接WAVアップロード
/api/audio/esp32/stream   # ESP32からのストリーミング（将来拡張用）
```

## 実装変更点

### 1. ルート定義 (`esp32Routes.ts`)
```typescript
router.post('/esp32/upload', uploadWavDirect)
router.post('/esp32/stream', uploadWavStream)
```

### 2. Express設定 (`app.ts`)
```typescript
// 修正前
app.use('/upload', express.raw({...}))
app.use('/', esp32Routes)

// 修正後
app.use('/api/audio/esp32', express.raw({...}))
app.use('/api/audio', esp32Routes)
```

### 3. ESP32側の呼び出し方法
```cpp
// 修正前: POST /upload
// 修正後: POST /api/audio/esp32/upload
client.printf("POST /api/audio/esp32/upload HTTP/1.1\r\n");
```

## テスト結果
- ✅ 新エンドポイント `/api/audio/esp32/upload` 正常動作
- ✅ WAVファイル受信・保存成功 (264KB)
- ✅ ファイル形式検証動作
- ✅ 既存APIとの命名一貫性確保

## 利点
- **一貫性**: 全APIが`/api/`プレフィックスで統一
- **分類**: `audio`カテゴリで音声関連API整理
- **明示性**: `esp32`でデバイス特化機能を明示
- **拡張性**: 将来的なESP32専用機能追加が容易