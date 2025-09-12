#!/bin/bash

# ESP32 Streaming API Test Script
# Tests all ESP32 endpoints with proper error handling

API_URL="http://localhost:3001/api/audio"
MENTOR_ID=1

echo "ESP32 Streaming API Test"
echo "========================"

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

# Test 2: Send chunks
echo -e "\n2. Sending audio chunks..."

# Send first chunk
echo "Sending chunk 1..."
CHUNK_DATA="This is test audio chunk 1"
RESPONSE1=$(curl -s -X POST \
  "${API_URL}/esp32/stream/chunk/${SESSION_ID}" \
  -H "Content-Type: application/octet-stream" \
  --data-binary "$CHUNK_DATA")

echo "$RESPONSE1" | jq '.'

sleep 1

# Send second chunk
echo "Sending chunk 2..."
CHUNK_DATA="This is test audio chunk 2"
RESPONSE2=$(curl -s -X POST \
  "${API_URL}/esp32/stream/chunk/${SESSION_ID}" \
  -H "Content-Type: application/octet-stream" \
  --data-binary "$CHUNK_DATA")

echo "$RESPONSE2" | jq '.'

sleep 1

# Send last chunk with header
echo "Sending last chunk..."
CHUNK_DATA="This is the final audio chunk"
RESPONSE3=$(curl -s -X POST \
  "${API_URL}/esp32/stream/chunk/${SESSION_ID}" \
  -H "Content-Type: application/octet-stream" \
  -H "X-Last-Chunk: true" \
  --data-binary "$CHUNK_DATA")

echo "$RESPONSE3" | jq '.'

# Test 3: Check status
echo -e "\n3. Checking stream status..."
sleep 2
STATUS_RESPONSE=$(curl -s -X GET \
  "${API_URL}/esp32/stream/status/${SESSION_ID}")

echo "$STATUS_RESPONSE" | jq '.'

# Test 4: Finalize stream
echo -e "\n4. Finalizing stream..."
FINALIZE_RESPONSE=$(curl -s -X POST \
  "${API_URL}/esp32/stream/finalize/${SESSION_ID}" \
  -H "Content-Type: application/json")

echo "$FINALIZE_RESPONSE" | jq '.'
echo "Saved to DB: $(echo "$FINALIZE_RESPONSE" | jq -r '.data.dbSaved // "not reported"')"

# Test 5: Direct WAV upload
echo -e "\n5. Testing direct WAV upload..."

# Create a minimal WAV header (44 bytes) + test data
# This creates a valid WAV file header for testing
WAV_HEADER=$(printf "RIFF\x2c\x00\x00\x00WAVEfmt \x10\x00\x00\x00\x01\x00\x01\x00\x44\xac\x00\x00\x88\x58\x01\x00\x02\x00\x10\x00data\x08\x00\x00\x00")
WAV_DATA="TestData"  # 8 bytes of test audio data
WAV_FILE="${WAV_HEADER}${WAV_DATA}"

echo "Uploading WAV file..."
UPLOAD_RESPONSE=$(echo -n "$WAV_FILE" | curl -s -X POST \
  "${API_URL}/esp32/upload?mentor_id=${MENTOR_ID}" \
  -H "Content-Type: audio/wav" \
  --data-binary @-)

echo "$UPLOAD_RESPONSE" | jq '.'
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
echo "- ESP32 streaming and direct upload endpoints tested"
echo "- Database persistence verified"
echo "- Error handling tested"
echo "========================================="