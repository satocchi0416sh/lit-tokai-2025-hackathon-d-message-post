#!/bin/bash

# ESP32ストリーミングアップロードをテストするスクリプト

BASE_URL="http://localhost:3001/api/audio/esp32"
MENTOR_ID=1

echo "🚀 ESP32ストリーミングアップロードテスト開始"
echo "=================================="

# テスト用WAVファイルを作成
if command -v ffmpeg &> /dev/null; then
  echo "📱 テスト用WAVファイルを生成中..."
  ffmpeg -f lavfi -i "sine=frequency=440:duration=5" -ar 44100 -ac 1 -f wav test_stream.wav -y 2>/dev/null
else
  echo "❌ ffmpegがインストールされていません。"
  exit 1
fi

if [ ! -f "test_stream.wav" ]; then
  echo "❌ テストファイルの生成に失敗しました"
  exit 1
fi

echo "✅ テストファイル生成完了 ($(wc -c < test_stream.wav) bytes)"

# 1. ストリーミングセッション開始
echo ""
echo "📡 1. ストリーミングセッション開始..."
START_RESPONSE=$(curl -s -X POST "${BASE_URL}/stream/start?mentor_id=${MENTOR_ID}")
echo "Response: $START_RESPONSE"

# セッションIDを抽出
SESSION_ID=$(echo $START_RESPONSE | grep -o '"sessionId":"[^"]*"' | cut -d'"' -f4)

if [ -z "$SESSION_ID" ]; then
  echo "❌ セッションIDの取得に失敗しました"
  exit 1
fi

echo "✅ セッションID: $SESSION_ID"

# 2. WAVファイルをチャンクに分割して送信
echo ""
echo "📦 2. チャンク送信中..."
CHUNK_SIZE=8192  # 8KB chunks
FILE_SIZE=$(wc -c < test_stream.wav)
CHUNKS_SENT=0

dd if=test_stream.wav bs=$CHUNK_SIZE 2>/dev/null | while read -r -n $CHUNK_SIZE chunk; do
  CHUNKS_SENT=$((CHUNKS_SENT + 1))
  BYTES_SENT=$((CHUNKS_SENT * CHUNK_SIZE))
  
  # 最後のチャンクかチェック
  if [ $BYTES_SENT -ge $FILE_SIZE ]; then
    IS_LAST_CHUNK="true"
    echo "📮 最後のチャンク #$CHUNKS_SENT を送信中..."
  else
    IS_LAST_CHUNK="false"
    echo "📦 チャンク #$CHUNKS_SENT を送信中..."
  fi
  
  # チャンク送信
  echo -n "$chunk" | curl -s -X POST \
    -H "Content-Type: audio/wav" \
    -H "X-Last-Chunk: $IS_LAST_CHUNK" \
    --data-binary @- \
    "${BASE_URL}/stream/chunk/${SESSION_ID}"
  
  echo ""
  
  if [ "$IS_LAST_CHUNK" = "true" ]; then
    break
  fi
done

# 別アプローチ: split を使用してチャンク送信
echo ""
echo "📦 別方式でチャンク送信..."

# ファイルを分割
split -b $CHUNK_SIZE test_stream.wav chunk_
CHUNK_FILES=(chunk_*)
TOTAL_CHUNKS=${#CHUNK_FILES[@]}

for i in "${!CHUNK_FILES[@]}"; do
  chunk_file="${CHUNK_FILES[$i]}"
  chunk_num=$((i + 1))
  
  if [ $chunk_num -eq $TOTAL_CHUNKS ]; then
    IS_LAST_CHUNK="true"
    echo "📮 最後のチャンク $chunk_num/$TOTAL_CHUNKS を送信中..."
  else
    IS_LAST_CHUNK="false"
    echo "📦 チャンク $chunk_num/$TOTAL_CHUNKS を送信中..."
  fi
  
  RESPONSE=$(curl -s -X POST \
    -H "Content-Type: audio/wav" \
    -H "X-Last-Chunk: $IS_LAST_CHUNK" \
    --data-binary "@$chunk_file" \
    "${BASE_URL}/stream/chunk/${SESSION_ID}")
  
  echo "Response: $RESPONSE"
  
  # チャンクファイルを削除
  rm "$chunk_file"
done

# 3. ステータス確認
echo ""
echo "📊 3. ストリーミング状態確認..."
STATUS_RESPONSE=$(curl -s "${BASE_URL}/stream/status/${SESSION_ID}")
echo "Status: $STATUS_RESPONSE"

# 4. ストリーミング完了
echo ""
echo "🏁 4. ストリーミング完了..."
FINALIZE_RESPONSE=$(curl -s -X POST "${BASE_URL}/stream/finalize/${SESSION_ID}")
echo "Finalize: $FINALIZE_RESPONSE"

# クリーンアップ
echo ""
echo "🧹 クリーンアップ中..."
rm -f test_stream.wav chunk_*

echo ""
echo "✅ ESP32ストリーミングテスト完了!"
echo "=================================="

# 使用方法の説明
echo ""
echo "📋 ESP32側での使用方法:"
echo "1. セッション開始: POST ${BASE_URL}/stream/start?mentor_id=${MENTOR_ID}"
echo "2. チャンク送信: POST ${BASE_URL}/stream/chunk/{sessionId}"
echo "   - Header: Content-Type: audio/wav"
echo "   - Header: X-Last-Chunk: true (最後のチャンクの場合)"
echo "   - Body: WAVチャンクバイナリ"
echo "3. 完了: POST ${BASE_URL}/stream/finalize/{sessionId}"