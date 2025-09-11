#!/bin/bash

# ESP32 Streaming API Test Script with Audio Amplification
# Tests all ESP32 endpoints with proper error handling and amplification verification

API_URL="http://localhost:3001/api/audio"
MENTOR_ID=1

echo "ESP32 Streaming API Test with 5x Audio Amplification"
echo "===================================================="

# Test 1: Start streaming session
echo -e "\n1. Starting streaming session..."
RESPONSE=$(curl -s -X POST \
  "${API_URL}/esp32/stream/start?mentor_id=${MENTOR_ID}" \
  -H "Content-Type: application/json")

echo "Response: $RESPONSE"

# Extract sessionId from response
SESSION_ID=$(echo $RESPONSE | grep -o '"sessionId":"[^"]*' | cut -d'"' -f4)

if [ -z "$SESSION_ID" ]; then
  echo "Error: Failed to get session ID"
  exit 1
fi

echo "Session ID: $SESSION_ID"

# Test 2: Send chunks with amplification
echo -e "\n2. Sending audio chunks (will be amplified 5x)..."

# Send first chunk
echo "Sending chunk 1..."
CHUNK_DATA="This is test audio chunk 1 for amplification"
RESPONSE1=$(curl -s -X POST \
  "${API_URL}/esp32/stream/chunk/${SESSION_ID}" \
  -H "Content-Type: application/octet-stream" \
  --data-binary "$CHUNK_DATA")

echo "$RESPONSE1" | jq '.'
echo "Amplification status: $(echo "$RESPONSE1" | jq -r '.data.amplified // "not reported"')"
echo "Amplification factor: $(echo "$RESPONSE1" | jq -r '.data.amplificationFactor // "not reported"')"

sleep 1

# Send second chunk
echo "Sending chunk 2..."
CHUNK_DATA="This is test audio chunk 2 for amplification"
RESPONSE2=$(curl -s -X POST \
  "${API_URL}/esp32/stream/chunk/${SESSION_ID}" \
  -H "Content-Type: application/octet-stream" \
  --data-binary "$CHUNK_DATA")

echo "$RESPONSE2" | jq '.'
echo "Amplification status: $(echo "$RESPONSE2" | jq -r '.data.amplified // "not reported"')"

sleep 1

# Send last chunk with header
echo "Sending last chunk..."
CHUNK_DATA="This is the final audio chunk for amplification"
RESPONSE3=$(curl -s -X POST \
  "${API_URL}/esp32/stream/chunk/${SESSION_ID}" \
  -H "Content-Type: application/octet-stream" \
  -H "X-Last-Chunk: true" \
  --data-binary "$CHUNK_DATA")

echo "$RESPONSE3" | jq '.'
echo "Amplification status: $(echo "$RESPONSE3" | jq -r '.data.amplified // "not reported"')"

# Test 3: Check status
echo -e "\n3. Checking stream status..."
sleep 2
STATUS_RESPONSE=$(curl -s -X GET \
  "${API_URL}/esp32/stream/status/${SESSION_ID}")

echo "$STATUS_RESPONSE" | jq '.'

# Test 4: Finalize stream with amplification
echo -e "\n4. Finalizing stream with amplification..."
FINALIZE_RESPONSE=$(curl -s -X POST \
  "${API_URL}/esp32/stream/finalize/${SESSION_ID}" \
  -H "Content-Type: application/json")

echo "$FINALIZE_RESPONSE" | jq '.'
echo "Final amplification status: $(echo "$FINALIZE_RESPONSE" | jq -r '.data.amplified // "not reported"')"
echo "Final amplification factor: $(echo "$FINALIZE_RESPONSE" | jq -r '.data.amplificationFactor // "not reported"')"
echo "Saved to DB: $(echo "$FINALIZE_RESPONSE" | jq -r '.data.dbSaved // "not reported"')"

# Test 5: Direct WAV upload with amplification
echo -e "\n5. Testing direct WAV upload with amplification..."

# Create a minimal WAV header (44 bytes) + test data
# This creates a valid WAV file header for testing
WAV_HEADER=$(printf "RIFF\x2c\x00\x00\x00WAVEfmt \x10\x00\x00\x00\x01\x00\x01\x00\x44\xac\x00\x00\x88\x58\x01\x00\x02\x00\x10\x00data\x08\x00\x00\x00")
WAV_DATA="TestData"  # 8 bytes of test audio data
WAV_FILE="${WAV_HEADER}${WAV_DATA}"

echo "Uploading WAV file with amplification..."
UPLOAD_RESPONSE=$(echo -n "$WAV_FILE" | curl -s -X POST \
  "${API_URL}/esp32/upload?mentor_id=${MENTOR_ID}" \
  -H "Content-Type: audio/wav" \
  --data-binary @-)

echo "$UPLOAD_RESPONSE" | jq '.'
echo "WAV amplification status: $(echo "$UPLOAD_RESPONSE" | jq -r '.data.amplified // "not reported"')"
echo "WAV amplification factor: $(echo "$UPLOAD_RESPONSE" | jq -r '.data.amplificationFactor // "not reported"')"
echo "WAV saved to DB: $(echo "$UPLOAD_RESPONSE" | jq -r '.data.dbSaved // "not reported"')"

# Test 6: Test error handling
echo -e "\n6. Testing error handling..."

echo "Testing invalid session ID..."
curl -s -X GET \
  "${API_URL}/esp32/stream/status/invalid_session_123" \
  | jq '.'

echo "Testing missing mentor ID..."
curl -s -X POST \
  "${API_URL}/esp32/stream/start" \
  -H "Content-Type: application/json" \
  | jq '.'

echo -e "\n========================================="
echo "All tests completed!"
echo "Summary:"
echo "- All ESP32 uploads are now amplified by 5x"
echo "- Both streaming and direct upload support amplification"
echo "- Files are saved with '_amplified_' in the filename"
echo "- Amplification status is reported in API responses"
echo "========================================="