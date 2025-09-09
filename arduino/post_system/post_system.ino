#include "FS.h"
#include "SD.h"
#include "SPI.h"
#include "driver/i2s.h"
#include <UUID.h>
#include <WiFi.h>
#include <MFRC522.h>
#include <ArduinoJson.h>

// ============== I2S & SD Card Pins ==============
// I2S
#define I2S_WS_PIN 26   // LRCL, WS
#define I2S_SCK_PIN 25  // BCLK, SCK
#define I2S_SD_PIN 27   // DOUT, SD

// SPI
#define SPI_MOSI_PIN 23
#define SPI_MISO_PIN 19
#define SPI_SCK_PIN 18

// SD Card (default VSPI)
#define SD_CS_PIN 5

// NFC reader
#define NFC_SDA_PIN 15
#define NFC_RESET_PIN 16
MFRC522 mfrc522(NFC_SDA_PIN, NFC_RESET_PIN);
String tagId;

#define BUTTON_PIN 14

// ============== Recording Settings ==============
UUID uuid;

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
const char* ssid = "UdudhLAN";
const char* pass = "h76wzzre";
const char* server = "10.237.39.242";
const int port = 3001;

const char* root_ca= \
"-----BEGIN CERTIFICATE-----\n" \
"MIIDqDCCA06gAwIBAgIQPQ60g5KTtvYTkjvjRyUGfTAKBggqhkjOPQQDAjA7MQsw\n" \
"CQYDVQQGEwJVUzEeMBwGA1UEChMVR29vZ2xlIFRydXN0IFNlcnZpY2VzMQwwCgYD\n" \
"VQQDEwNXRTEwHhcNMjUwOTAxMTM1MDQ1WhcNMjUxMTMwMTQ0NzUzWjAXMRUwEwYD\n" \
"VQQDEwxoYXJ1dGlyby5uZXQwWTATBgcqhkjOPQIBBggqhkjOPQMBBwNCAAQHodB0\n" \
"958u9huUGYnhU9td4kYRnLtkDn4fnjm69cyEFcC4qEZY6nOZMfdTdXsMVRxHeqOO\n" \
"Bw5s/6aUyKpOHx8zo4ICVjCCAlIwDgYDVR0PAQH/BAQDAgeAMBMGA1UdJQQMMAoG\n" \
"CCsGAQUFBwMBMAwGA1UdEwEB/wQCMAAwHQYDVR0OBBYEFOgigDJlYTdTjTiAIVwS\n" \
"FNkgY+j+MB8GA1UdIwQYMBaAFJB3kjVnxP+ozKnme9mAeXvMk/k4MF4GCCsGAQUF\n" \
"BwEBBFIwUDAnBggrBgEFBQcwAYYbaHR0cDovL28ucGtpLmdvb2cvcy93ZTEvUFE0\n" \
"MCUGCCsGAQUFBzAChhlodHRwOi8vaS5wa2kuZ29vZy93ZTEuY3J0MCcGA1UdEQQg\n" \
"MB6CDGhhcnV0aXJvLm5ldIIOKi5oYXJ1dGlyby5uZXQwEwYDVR0gBAwwCjAIBgZn\n" \
"gQwBAgEwNgYDVR0fBC8wLTAroCmgJ4YlaHR0cDovL2MucGtpLmdvb2cvd2UxL2ti\n" \
"NnhXei1UY3RZLmNybDCCAQUGCisGAQQB1nkCBAIEgfYEgfMA8QB3AN3cyjSV1+EW\n" \
"BeeVMvrHn/g9HFDf2wA6FBJ2Ciysu8gqAAABmQXCVnUAAAQDAEgwRgIhAJyPlWV7\n" \
"W7JP8Md/+X2wj6npElfKz1XMzuMzw5w8oH0QAiEA0xTJysO5jA1F3PofeM3X133P\n" \
"NUBgAIwYnbofz8kA9S8AdgAaBP9J0FQdQK/2oMO/8djEZy9O7O4jQGiYaxdALtyJ\n" \
"fQAAAZkFwlddAAAEAwBHMEUCIQDM/gM0I4I4R+XK2331iz9mC1BTbHef4n6A01af\n" \
"FWVMJwIgNpLGF7CrPOAPQouJTeMLWqYew5Xs72r7SkIlXHc0ucwwCgYIKoZIzj0E\n" \
"AwIDSAAwRQIgTLbm8bVye5WxL8k2oZfTGbPxKV0fcn+KvrEmuoAEutcCIQDTrm7v\n" \
"St9oQop2kKGklJxyEptC41iR96eqmJH6j4nQeg\n" \
"-----END CERTIFICATE----- \n";

// Function Prototypes
void writeWavHeader(File file, int sampleRate, int bitsPerSample, int channels);
void updateWavHeader(File file, uint32_t totalDataSize);
void listDir(fs::FS &fs, const char *dirname, uint8_t levels);

void init_i2s() {
  Serial.println("Configuring I2S...");
  i2s_config_t i2s_config = {
    .mode = (i2s_mode_t)(I2S_MODE_MASTER | I2S_MODE_RX),
    .sample_rate = I2S_SAMPLE_RATE,
    .bits_per_sample = I2S_BITS_PER_SAMPLE,
    .channel_format = I2S_CHANNEL_FORMAT,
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
  if (!SD.begin(SD_CS_PIN)) {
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
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("WiFi connected");
}

String postMentorID(String mentorId) {
  WiFiClient client;
  // client.setCACert(root_ca);
  
  if (!client.connect(server, port)) {
    Serial.println("Connection failed!");
    return "";
  }
  mentorId = "1";

  client.printf("POST /api/audio/esp32/stream/start?mentor_id=%s HTTP/1.1\r\n", mentorId);
  client.printf("Host: %s\r\n", server);
  client.printf("Content-Type: application/json\r\n");
  client.print("\r\n");

  // レスポンスを受け取ってidを取得
  while (client.connected()) {
    String line = client.readStringUntil('\n');
    if (line == "\r") break;  // ヘッダ終了
  }
  StaticJsonDocument<200> doc;
  String body = client.readString();
  Serial.println("Response: " + body);
  deserializeJson(doc, body);
  return doc['data']['messageId'];
}

void postWavFile(String sessionId, File audioFile) {
  uint32_t fileSize = audioFile.size();
  WiFiClient client;
  if (!client.connect(server, port)) {
    Serial.println("Connection failed!");
    return;
  }

  client.printf("POST /api/audio/esp32/stream/chunk/%s HTTP/1.1\r\n", sessionId.c_str());
  client.printf("Host: %s\r\n", server);
  client.print("Content-Type: audio/wav\r\n");
  client.printf("Content-Length: %ld\r\n", fileSize);
  client.print("Connection: close\r\n");
  client.print("\r\n");

  // チャンク転送
  const size_t bufSize = 1024;
  uint8_t buf[bufSize];
  while (audioFile.available()) {
    size_t n = audioFile.read(buf, bufSize);
    client.write(buf, n);
  }

  audioFile.close();

  // レスポンスを確認
  while (client.connected()) {
    String line = client.readStringUntil('\n');
    Serial.println(line);
  }
}

void finalizeStreaming(String sessionId) {
  WiFiClient client;
  if (!client.connect(server, port)) {
    Serial.println("Connection failed!");
    return;
  }

  client.printf("POST /api/audio/esp32/stream/finalize/%s HTTP/1.1\r\n", sessionId.c_str());
  client.printf("Host: %s\r\n", server);
  client.print("Content-Type: audio/wav\r\n");
  client.print("Connection: close\r\n");
  client.print("\r\n");

  // レスポンスを確認
  while (client.connected()) {
    String line = client.readStringUntil('\n');
    Serial.println(line);
  }
}

void setup() {
  Serial.begin(115200);
  while (!Serial)
    ;

  pinMode(BUTTON_PIN, INPUT);
  SPI.begin(SPI_SCK_PIN, SPI_MISO_PIN, SPI_MOSI_PIN);

  init_nfc();

  delay(1000);

  init_i2s();
  init_sd();

  // センサーの後じゃないと、電力の問題で初期化が完了しない
  init_wifi();
  // mockでtagIdを設定
  tagId = "7B126D05";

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

    // Open file for writing
    uuid.generate();
    char filePath[50];  // Allocate a buffer for the file path
    strcpy(filePath, "/");
    strcat(filePath, uuid.toCharArray());
    strcat(filePath, ".wav");
    Serial.printf("Creating file: %s\n", filePath);  // Add log to check the generated path
    recording_file = SD.open(filePath, FILE_WRITE);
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

    // Update the WAV header with the correct file sizes
    updateWavHeader(recording_file, total_bytes_recorded);

    recording_file.close();
    Serial.println("File closed. Recording saved.");
    listDir(SD, "/", 0);

    String sessionId = postMentorID(tagId);
    postWavFile(sessionId, recording_file);
    finalizeStreaming(sessionId);
    tagId = "";
  }

  if (!button_pressed && !is_recording) {
    if (!mfrc522.PICC_IsNewCardPresent()) return;
    if (!mfrc522.PICC_ReadCardSerial()) return;

    for (byte i = 0; i < mfrc522.uid.size; i++) {
      if (mfrc522.uid.uidByte[i] < 0x10) tagId += "0"; 
      tagId += String(mfrc522.uid.uidByte[i], HEX);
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