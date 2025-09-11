#include "FS.h"
#include "SD.h"
#include "SPI.h"
#include "driver/i2s.h"
#include <UUID.h>
#include <WiFi.h>
#include <MFRC522.h>
#include <ArduinoJson.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>

// ============== I2S & SD Card Pins ==============
// I2S
#define I2S_WS_PIN 26   // LRCL, WS
#define I2S_SCK_PIN 25  // BCLK, SCK
#define I2S_SD_PIN 27   // DOUT, SD

// SPI
#define SPI_MOSI_PIN 23
#define SPI_MISO_PIN 19
#define SPI_SCK_PIN 18

SPIClass hspi(HSPI);
#define HSPI_MOSI_PIN 13
#define HSPI_MISO_PIN 12
#define HSPI_SCK_PIN 14

// SD Card (default VSPI)
#define SD_CS_PIN 5

// NFC reader
#define NFC_SDA_PIN 15
#define NFC_RESET_PIN 16
MFRC522 mfrc522(NFC_SDA_PIN, NFC_RESET_PIN);
String tagId;

// GPIO
#define BUTTON_PIN 17
#define WHITE_PIN 33
#define RED_PIN 32
#define GREEN_PIN 22

// Struct
struct BlinkParams {
  int pin;
  uint32_t duration_ms;
  int delay_ms;
};

TaskHandle_t blinkTaskHandle = NULL;

// ============== Recording Settings ==============
UUID uuid;
char current_file_path[50];

// I2S Configuration
#define I2S_PORT I2S_NUM_0
#define I2S_SAMPLE_RATE 16000
#define I2S_BITS_PER_SAMPLE I2S_BITS_PER_SAMPLE_32BIT
#define I2S_CHANNEL_FORMAT I2S_CHANNEL_FMT_ONLY_LEFT
#define I2S_READ_BUFFER_SIZE 2048  // 2KB buffer

// WAV File Header
const int WAV_HEADER_SIZE = 44;

// Recording State
File recording_file;
bool is_recording = false;
uint32_t total_bytes_recorded = 0;

// WiFi
const char *ssid = "UdudhLAN";
const char *pass = "h76wzzre";
const char *base = "api-message-post.harutiro.net";

const char *root_ca = \
  "-----BEGIN CERTIFICATE-----\n" \
  "MIIDqDCCA06gAwIBAgIQPQ60g5KTtvYTkjvjRyUGfTAKBggqhkjOPQQDAjA7MQsw" \
  "CQYDVQQGEwJVUzEeMBwGA1UEChMVR29vZ2xlIFRydXN0IFNlcnZpY2VzMQwwCgYD" \
  "VQQDEwNXRTEwHhcNMjUwOTAxMTM1MDQ1WhcNMjUxMTMwMTQ0NzUzWjAXMRUwEwYD" \
  "VQQDEwxoYXJ1dGlyby5uZXQwWTATBgcqhkjOPQIBBggqhkjOPQMBBwNCAAQHodB0" \
  "958u9huUGYnhU9td4kYRnLtkDn4fnjm69cyEFcC4qEZY6nOZMfdTdXsMVRxHeqOO" \
  "Bw5s/6aUyKpOHx8zo4ICVjCCAlIwDgYDVR0PAQH/BAQDAgeAMBMGA1UdJQQMMAoG" \
  "CCsGAQUFBwMBMAwGA1UdEwEB/wQCMAAwHQYDVR0OBBYEFOgigDJlYTdTjTiAIVwS" \
  "FNkgY+j+MB8GA1UdIwQYMBaAFJB3kjVnxP+ozKnme9mAeXvMk/k4MF4GCCsGAQUF" \
  "BwEBBFIwUDAnBggrBgEFBQcwAYYbaHR0cDovL28ucGtpLmdvb2cvcy93ZTEvUFE0" \
  "MCUGCCsGAQUFBzAChhlodHRwOi8vaS5wa2kuZ29vZy93ZTEuY3J0MCcGA1UdEQQg" \
  "MB6CDGhhcnV0aXJvLm5ldIIOKi5oYXJ1dGlyby5uZXQwEwYDVR0gBAwwCjAIBgZn" \
  "gQwBAgEwNgYDVR0fBC8wLTAroCmgJ4YlaHR0cDovL2MucGtpLmdvb2cvd2UxL2ti" \
  "NnhXei1UY3RZLmNybDCCAQUGCisGAQQB1nkCBAIEgfYEgfMA8QB3AN3cyjSV1+EW" \
  "BeeVMvrHn/g9HFDf2wA6FBJ2Ciysu8gqAAABmQXCVnUAAAQDAEgwRgIhAJyPlWV7" \
  "W7JP8Md/+X2wj6npElfKz1XMzuMzw5w8oH0QAiEA0xTJysO5jA1F3PofeM3X133P" \
  "NUBgAIwYnbofz8kA9S8AdgAaBP9J0FQdQK/2oMO/8djEZy9O7O4jQGiYaxdALtyJ" \
  "fQAAAZkFwlddAAAEAwBHMEUCIQDM/gM0I4I4R+XK2331iz9mC1BTbHef4n6A01af" \
  "FWVMJwIgNpLGF7CrPOAPQouJTeMLWqYew5Xs72r7SkIlXHc0ucwwCgYIKoZIzj0E" \
  "AwIDSAAwRQIgTLbm8bVye5WxL8k2oZfTGbPxKV0fcn+KvrEmuoAEutcCIQDTrm7v" \
  "St9oQop2kKGklJxyEptC41iR96eqmJH6j4nQeg\n" \
  "-----END CERTIFICATE-----\n";

// Function Prototypes
void writeWavHeader(File file, int sampleRate, int bitsPerSample, int channels);
void updateWavHeader(File file, uint32_t totalDataSize);
void listDir(fs::FS &fs, const char *dirname, uint8_t levels);
void startBlinking(int pin, uint32_t duration_ms);

void init_i2s() {
  Serial.println("Configuring I2S...");
  i2s_config_t i2s_config = {
    .mode = (i2s_mode_t)(I2S_MODE_MASTER | I2S_MODE_RX),
    .sample_rate = I2S_SAMPLE_RATE,
    .bits_per_sample = I2S_BITS_PER_SAMPLE,
    .channel_format = I2S_CHANNEL_FMT_ONLY_LEFT,
    .communication_format = I2S_COMM_FORMAT_I2S,
    .intr_alloc_flags = ESP_INTR_FLAG_LEVEL1,
    .dma_buf_count = 8,
    .dma_buf_len = 64,
    .use_apll = false
  };

  esp_err_t err = i2s_driver_install(I2S_PORT, &i2s_config, 0, NULL);
  if (err != ESP_OK) {
    Serial.printf("Failed to install I2S driver: %d\n", err);
    while (true)
      ;
  }

  i2s_pin_config_t pin_config = {
    .bck_io_num = I2S_SCK_PIN,
    .ws_io_num = I2S_WS_PIN,
    .data_out_num = I2S_PIN_NO_CHANGE,
    .data_in_num = I2S_SD_PIN
  };

  err = i2s_set_pin(I2S_PORT, &pin_config);
  if (err != ESP_OK) {
    Serial.printf("Failed to set I2S pins: %d\n", err);
    while (true)
      ;
  }
  Serial.println("I2S driver installed.");
}

void init_sd() {
  Serial.println("Initializing SD card...");
  if (!SD.begin(SD_CS_PIN, hspi)) {
    Serial.println("Card Mount Failed. Check wiring or card format.");
    while (true)
      ;
  }
  if (SD.cardType() == CARD_NONE) {
    Serial.println("No SD card attached");
    while (true)
      ;
  }
  Serial.println("SD card initialized.");
}

void init_nfc() {
  Serial.println("Initializing NFC reader...");

  mfrc522.PCD_Init();
  delay(4);
  mfrc522.PCD_DumpVersionToSerial();

  Serial.println("NFC reader initialized.");
}

void init_wifi() {
  Serial.print("Connecting to ");
  WiFi.begin(ssid, pass);
  int led = HIGH;
  while (WiFi.status() != WL_CONNECTED) {
    digitalWrite(WHITE_PIN, led);
    led = !led;
    delay(500);
    Serial.print(".");
  }
  digitalWrite(WHITE_PIN, HIGH);
  Serial.println("WiFi connected");
}

String startStreaming(String mentorId) {
  WiFiClientSecure client;
  client.setCACert(root_ca);

  HTTPClient http;
  String sessionId = "";

  if (mentorId.isEmpty()) {
    Serial.println("Mentor ID is empty. Aborting.");
    return "";
  }

  String url = "https://" + String(base) + "/api/audio/esp32/stream/start?mentor_id=" + mentorId;
  Serial.println("Starting stream with URL: " + url);

  http.begin(client, url);
  int httpCode = http.POST("");  // POST request with empty body

  if (httpCode > 0) {
    Serial.printf("[HTTPS] POST... code: %d\n", httpCode);
    if (httpCode == HTTP_CODE_OK) {
      String payload = http.getString();
      Serial.println("Response: " + payload);
      StaticJsonDocument<256> doc;
      DeserializationError error = deserializeJson(doc, payload);
      if (error) {
        Serial.print(F("deserializeJson() failed: "));
        Serial.println(error.f_str());
      } else {
        sessionId = doc["data"]["sessionId"].as<String>();
      }
    }
  } else {
    Serial.printf("[HTTPS] POST... failed, error: %s\n", http.errorToString(httpCode).c_str());
  }

  http.end();
  return sessionId;
}

void uploadWavFile(String sessionId, const char *filePath) {
  File audioFile = SD.open(filePath, FILE_READ);
  if (!audioFile) {
    Serial.println("Failed to open file for reading.");
    return;
  }

  size_t fileSize = audioFile.size();
  if (fileSize == 0) {
    Serial.println("Audio file is empty.");
    audioFile.close();
    return;
  }

  const size_t bufferSize = 4096;  // 4KB chunk size
  uint8_t *buffer = (uint8_t *)malloc(bufferSize);
  if (!buffer) {
    Serial.println("Failed to allocate memory for upload buffer");
    audioFile.close();
    return;
  }

  String url = "https://" + String(base) + "/api/audio/esp32/stream/chunk/" + sessionId;
  Serial.println("Uploading WAV file in chunks to: " + url);

  size_t bytesSent = 0;
  while (audioFile.available()) {
    size_t bytesToRead = audioFile.read(buffer, bufferSize);
    if (bytesToRead == 0) {
      break;  // End of file
    }

    WiFiClientSecure client;
    client.setCACert(root_ca);
    HTTPClient http;

    http.begin(client, url);
    http.addHeader("Content-Type", "audio/wav");

    int httpCode = http.POST(buffer, bytesToRead);

    if (httpCode > 0) {
      bytesSent += bytesToRead;
      Serial.printf("[HTTPS] Chunk upload... code: %d, Sent: %d / %d bytes\n", httpCode, bytesSent, fileSize);
    } else {
      Serial.printf("[HTTPS] Chunk upload... failed, error: %s\n", http.errorToString(httpCode).c_str());
      http.end();
      break;  // Stop on error
    }
    http.end();
  }

  free(buffer);
  audioFile.close();
  Serial.println("Finished sending all chunks.");
}

void finalizeStreaming(String sessionId) {
  if (sessionId.isEmpty()) {
    Serial.println("Session ID is empty, cannot finalize.");
    return;
  }

  WiFiClientSecure client;
  client.setCACert(root_ca);
  HTTPClient http;

  String url = "https://" + String(base) + "/api/audio/esp32/stream/finalize/" + sessionId;
  Serial.println("Finalizing stream: " + url);

  http.begin(client, url);
  int httpCode = http.POST("");  // POST with empty body

  if (httpCode > 0) {
    Serial.printf("[HTTPS] Finalize... code: %d\n", httpCode);
    String payload = http.getString();
    Serial.println("Response: " + payload);
  } else {
    Serial.printf("[HTTPS] Finalize... failed, error: %s\n", http.errorToString(httpCode).c_str());
  }

  http.end();
}

String readMentorIdFromNFC() {
  // Look for new cards
  if (!mfrc522.PICC_IsNewCardPresent()) {
    return "";
  }

  // Select one of the cards
  if (!mfrc522.PICC_ReadCardSerial()) {
    return "";
  }

  // The UID is now in mfrc522.uid.uidByte.
  // Convert the UID to a string to use as mentorId.
  String mentorId = "";
  for (byte i = 0; i < mfrc522.uid.size; i++) {
    mentorId.concat(String(mfrc522.uid.uidByte[i] < 0x10 ? "0" : ""));
    mentorId.concat(String(mfrc522.uid.uidByte[i], HEX));
  }
  mentorId.toUpperCase();

  // Halt the card
  mfrc522.PICC_HaltA();

  return mentorId;
}

void setup() {
  Serial.begin(115200);
  while (!Serial)
    ;

  pinMode(BUTTON_PIN, INPUT);
  pinMode(WHITE_PIN, OUTPUT);
  pinMode(RED_PIN, OUTPUT);
  pinMode(GREEN_PIN, OUTPUT);

  SPI.begin(SPI_SCK_PIN, SPI_MISO_PIN, SPI_MOSI_PIN, NFC_SDA_PIN);
  hspi.begin(HSPI_SCK_PIN, HSPI_MISO_PIN, HSPI_MOSI_PIN, SD_CS_PIN);

  // センサーの後じゃないと、電力の問題で初期化が完了しない
  init_wifi();
  // mockでtagIdを設定
  // tagId = "7B126D05";

  init_i2s();
  init_nfc();
  init_sd();

  Serial.println("Setup complete. Press and hold the button to record.");
}

void loop() {
  // Check the button state
  bool button_pressed = digitalRead(BUTTON_PIN);

  // --- Start Recording ---
  if (button_pressed && !is_recording && !tagId.isEmpty()) {
    is_recording = true;
    total_bytes_recorded = 0;

    Serial.println("Starting recording...");
    startBlinking(WHITE_PIN, 0, 300);

    mfrc522.PCD_SoftPowerDown();

    // Open file for writing
    uuid.generate();
    strcpy(current_file_path, "/");
    strcat(current_file_path, uuid.toCharArray());
    strcat(current_file_path, ".wav");
    Serial.printf("Creating file: %s\n", current_file_path);
    recording_file = SD.open(current_file_path, FILE_WRITE);
    if (!recording_file) {
      Serial.println("Failed to open file for writing.");
      is_recording = false;  // Abort
      return;
    }

    // Write a placeholder WAV header
    writeWavHeader(recording_file, I2S_SAMPLE_RATE, 32, 1);
  }

  // --- Continue Recording ---
  if (button_pressed && is_recording) {
    uint8_t i2s_read_buf[I2S_READ_BUFFER_SIZE];
    size_t bytes_read = 0;

    esp_err_t result = i2s_read(I2S_PORT, i2s_read_buf, I2S_READ_BUFFER_SIZE, &bytes_read, portMAX_DELAY);

    if (result == ESP_OK && bytes_read > 0) {
      recording_file.write(i2s_read_buf, bytes_read);
      total_bytes_recorded += bytes_read;
    } else {
      Serial.printf("I2S read error: %d\n", result);
    }
  }

  // --- Stop Recording (End Processing) ---
  if (!button_pressed && is_recording) {
    is_recording = false;
    Serial.printf("Recording complete. Total bytes recorded: %u\n", total_bytes_recorded);
    stopBlinking(WHITE_PIN);

    // Update the WAV header with the correct file sizes
    updateWavHeader(recording_file, total_bytes_recorded);
    recording_file.close();
    Serial.println("File closed. Recording saved.");

    digitalWrite(GREEN_PIN, HIGH);
    if (WiFi.status() == WL_CONNECTED) {
      String sessionId = startStreaming(tagId);
      if (!sessionId.isEmpty()) {
        uploadWavFile(sessionId, current_file_path);
        finalizeStreaming(sessionId);
        startBlinking(GREEN_PIN, 2000, 50);
      } else {
        digitalWrite(GREEN_PIN, LOW);
        startBlinking(RED_PIN, 2000, 200);
        Serial.println("Failed to get session ID. Upload aborted.");
      }
    } else {
      digitalWrite(GREEN_PIN, LOW);
      startBlinking(RED_PIN, 2000, 200);
      Serial.println("WiFi not connected. Skipping upload.");
    }
    digitalWrite(WHITE_PIN, HIGH);
    mfrc522.PCD_SoftPowerUp();
    tagId = "";
    Serial.println("Let's restart!");
  }

  if (!button_pressed && !is_recording) {
    String newMentorId = readMentorIdFromNFC();
    if (!newMentorId.isEmpty()) {
      digitalWrite(WHITE_PIN, LOW);
      startBlinking(GREEN_PIN, 3000, 500);
      tagId = newMentorId == "7B126D05" ? "1" : "2";
      Serial.println("Mentor ID " + tagId + " is ready. Press and hold the button to record.");
    }
  }
}


// Writes a basic 44-byte WAV header to the file
void writeWavHeader(File file, int sampleRate, int bitsPerSample, int channels) {
  byte header[WAV_HEADER_SIZE];

  header[0] = 'R';
  header[1] = 'I';
  header[2] = 'F';
  header[3] = 'F';
  // [4-7] ChunkSize (will be updated later)
  header[8] = 'W';
  header[9] = 'A';
  header[10] = 'V';
  header[11] = 'E';
  header[12] = 'f';
  header[13] = 'm';
  header[14] = 't';
  header[15] = ' ';
  header[16] = 16;
  header[17] = 0;
  header[18] = 0;
  header[19] = 0;  // Subchunk1Size (16 for PCM)
  header[20] = 1;
  header[21] = 0;  // AudioFormat (1 for PCM)
  header[22] = channels;
  header[23] = 0;
  header[24] = (byte)(sampleRate & 0xff);
  header[25] = (byte)((sampleRate >> 8) & 0xff);
  header[26] = (byte)((sampleRate >> 16) & 0xff);
  header[27] = (byte)((sampleRate >> 24) & 0xff);
  long byteRate = sampleRate * channels * (bitsPerSample / 8);
  header[28] = (byte)(byteRate & 0xff);
  header[29] = (byte)((byteRate >> 8) & 0xff);
  header[30] = (byte)((byteRate >> 16) & 0xff);
  header[31] = (byte)((byteRate >> 24) & 0xff);
  header[32] = channels * (bitsPerSample / 8);
  header[33] = 0;  // BlockAlign
  header[34] = bitsPerSample;
  header[35] = 0;
  header[36] = 'd';
  header[37] = 'a';
  header[38] = 't';
  header[39] = 'a';
  // [40-43] Subchunk2Size (will be updated later)

  file.write(header, WAV_HEADER_SIZE);
}

// Updates the WAV header with the final file sizes
void updateWavHeader(File file, uint32_t totalDataSize) {
  uint32_t fileSize = totalDataSize + WAV_HEADER_SIZE - 8;

  // Seek to the ChunkSize field (offset 4) and write the file size
  file.seek(4);
  file.write((byte *)&fileSize, 4);

  // Seek to the Subchunk2Size field (offset 40) and write the data size
  file.seek(40);
  file.write((byte *)&totalDataSize, 4);
}

void listDir(fs::FS &fs, const char *dirname, uint8_t levels) {
  Serial.printf("Listing directory: %s\n", dirname);

  File root = fs.open(dirname);
  if (!root) {
    Serial.println("Failed to open directory");
    return;
  }
  if (!root.isDirectory()) {
    Serial.println("Not a directory");
    return;
  }

  File file = root.openNextFile();
  while (file) {
    if (file.isDirectory()) {
      Serial.print("  DIR : ");
      Serial.println(file.name());
      if (levels) {
        listDir(fs, file.path(), levels - 1);
      }
    } else {
      Serial.print("  FILE: ");
      Serial.print(file.name());
      Serial.print("  SIZE: ");
      Serial.println(file.size());
    }
    file = root.openNextFile();
  }
}

void ledBlinkTask(void *pvParameters) {
  BlinkParams *params = (BlinkParams *)pvParameters;
  int ledPin = params->pin;
  uint32_t duration = params->duration_ms;
  int delay_ms = params->delay_ms / portTICK_PERIOD_MS;

  // メモリ解放
  delete params;

  pinMode(ledPin, OUTPUT);

  uint32_t startTime = millis();
  Serial.printf("Task started for pin %d, duration %d ms.\n", ledPin, duration);

  // 指定された時間が経過するまでループ
  while (millis() - startTime < duration) {
    digitalWrite(ledPin, HIGH);
    vTaskDelay(delay_ms);
    digitalWrite(ledPin, LOW);
    vTaskDelay(delay_ms);
  }

  digitalWrite(ledPin, LOW);
  Serial.printf("Task for pin %d finished. Deleting task.\n", ledPin);

  vTaskDelete(NULL);  // タスク自身を削除
}

void ledContinuouBlinkTask(void *pvParameters) {
  BlinkParams *params = (BlinkParams *)pvParameters;
  int ledPin = params->pin;
  int delay_ms = params->delay_ms / portTICK_PERIOD_MS;

  // メモリ解放
  delete params;

  pinMode(ledPin, OUTPUT);

  // 指定された時間が経過するまでループ
  while (1) {
    digitalWrite(ledPin, HIGH);
    vTaskDelay(delay_ms);
    digitalWrite(ledPin, LOW);
    vTaskDelay(delay_ms);
  }
}

void startBlinking(int pin, uint32_t duration_ms, int delay_ms) {
  BlinkParams *params = new BlinkParams{ pin, duration_ms, delay_ms };

  if (duration_ms == 0) {
    xTaskCreate(
      ledContinuouBlinkTask,
      "LED Continuou Blink Task",
      2048,
      params,
      1,
      &blinkTaskHandle);
  } else {
    xTaskCreate(
      ledBlinkTask,
      "LED Blink Task",
      2048,
      params,
      1,
      NULL);
  }
}

void stopBlinking(int pin) {
  digitalWrite(pin, LOW);
  vTaskDelete(blinkTaskHandle);
  blinkTaskHandle = NULL;
}