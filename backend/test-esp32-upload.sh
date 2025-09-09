#!/bin/bash

# ESP32からのWAVファイル直接アップロードをテストするスクリプト

# テスト用WAVファイルを作成（macOSの場合）
# ffmpegがインストールされている場合
if command -v ffmpeg &> /dev/null; then
  echo "テスト用WAVファイルを生成中..."
  ffmpeg -f lavfi -i "sine=frequency=440:duration=3" -ar 44100 -ac 1 -f wav test_audio.wav -y 2>/dev/null
else
  echo "ffmpegがインストールされていません。既存のWAVファイルを使用してください。"
fi

# ESP32からのアップロードをシミュレート
if [ -f "test_audio.wav" ]; then
  echo "ESP32アップロードをシミュレーション中..."
  
  # メンターID=1でアップロード
  curl -X POST \
    -H "Content-Type: audio/wav" \
    -H "Content-Length: $(wc -c < test_audio.wav)" \
    --data-binary @test_audio.wav \
    http://localhost:3001/api/audio/esp32/upload?mentor_id=1
  
  echo ""
  echo "アップロード完了"
  
  # クリーンアップ
  rm -f test_audio.wav
else
  echo "test_audio.wavファイルが見つかりません"
  echo "手動でWAVファイルを用意して以下のコマンドを実行してください："
  echo ""
  echo "curl -X POST \\"
  echo "  -H \"Content-Type: audio/wav\" \\"
  echo "  -H \"Content-Length: \$(wc -c < your_audio.wav)\" \\"
  echo "  --data-binary @your_audio.wav \\"
  echo "  http://localhost:3001/api/audio/esp32/upload?mentor_id=1"
fi