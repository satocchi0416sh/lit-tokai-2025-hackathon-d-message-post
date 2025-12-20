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
#define BUZZER_PIN 4

// Struct
struct BlinkParams {
  int pin;
  uint32_t duration_ms;
  int delay_ms;
};

struct Beep {
  int on_ms;
  int off_ms;
};

struct BeepParams {
  const Beep *sequence;  // 再生するビープ音シーケンスへのポインタ
  int count;             // シーケンスの長さ
};

// --- 再生したいサウンドパターンを事前に定義 ---
const Beep success_sequence[] = { { 100, 50 }, { 100, 50 }, { 100, 0 } };  // ピピピッ
const Beep error_sequence[] = { { 400, 100 }, { 400, 0 } };                // ブー ブー
const Beep prepared_sequence[] = { { 100, 50 }, { 100, 50 } };             // ピピッ
const Beep ok_sequence[] = { { 100, 0 } };                                 // ピッ

// 非同期タスク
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
const char *base = "https://api-message-post.harutiro.net";

const char *root_ca =
  "-----BEGIN CERTIFICATE-----\n"
  "MIICCTCCAY6gAwIBAgINAgPlwGjvYxqccpBQUjAKBggqhkjOPQQDAzBHMQswCQYD\n"
  "VQQGEwJVUzEiMCAGA1UEChMZR29vZ2xlIFRydXN0IFNlcnZpY2VzIExMQzEUMBIG\n"
  "A1UEAxMLR1RTIFJvb3QgUjQwHhcNMTYwNjIyMDAwMDAwWhcNMzYwNjIyMDAwMDAw\n"
  "WjBHMQswCQYDVQQGEwJVUzEiMCAGA1UEChMZR29vZ2xlIFRydXN0IFNlcnZpY2Vz\n"
  "IExMQzEUMBIGA1UEAxMLR1RTIFJvb3QgUjQwdjAQBgcqhkjOPQIBBgUrgQQAIgNi\n"
  "AATzdHOnaItgrkO4NcWBMHtLSZ37wWHO5t5GvWvVYRg1rkDdc/eJkTBa6zzuhXyi\n"
  "QHY7qca4R9gq55KRanPpsXI5nymfopjTX15YhmUPoYRlBtHci8nHc8iMai/lxKvR\n"
  "HYqjQjBAMA4GA1UdDwEB/wQEAwIBhjAPBgNVHRMBAf8EBTADAQH/MB0GA1UdDgQW\n"
  "BBSATNbrdP9JNqPV2Py1PsVq8JQdjDAKBggqhkjOPQQDAwNpADBmAjEA6ED/g94D\n"
  "9J+uHXqnLrmvT/aDHQ4thQEd0dlq7A/Cr8deVl5c1RxYIigL9zC2L7F8AjEA8GE8\n"
  "p/SgguMh1YQdc4acLa/KNJvxn7kjNuK8YAOdgLOaVsjh4rsUecrNIdSUtUlD\n"
  "-----END CERTIFICATE-----\n";

// Function Prototypes
void writeWavHeader(File file, int sampleRate, int bitsPerSample, int channels);
void updateWavHeader(File file, uint32_t totalDataSize);
void listDir(fs::FS &fs, const char *dirname, uint8_t levels);
void startBlinking(int pin, uint32_t duration_ms);
void playSuccessSound();
void playErrorSound();
void playPreparedSound();
void playOkSound();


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
  int led = HIGH;
  bool done = true;
  WiFi.begin(ssid, pass);
  while (done) {
    Serial.print("WiFi connecting");
    auto last = millis();
    while (WiFi.status() != WL_CONNECTED && last + 5000 > millis()) {
      digitalWrite(WHITE_PIN, led);
      led = !led;
      delay(500);
      Serial.print(".");
    }
    if (WiFi.status() == WL_CONNECTED) {
      done = false;
    } else {
      Serial.println("retry");
      WiFi.disconnect();
      WiFi.reconnect();
    }
  }
  Serial.println("\nWiFi connected.");

  digitalWrite(WHITE_PIN, HIGH);
  Serial.println("WiFi connected");
}

String startStreaming(String mentorId) {
  //WiFiClient client;
  WiFiClientSecure client;
  client.setCACert(root_ca);

  HTTPClient http;
  String sessionId = "";

  if (mentorId.isEmpty()) {
    Serial.println("Mentor ID is empty. Aborting.");
    return "";
  }

  // String url = "http://10.237.39.242:3001/api/audio/esp32/stream/start?mentor_id=" + mentorId;
  String url = String(base) + "/api/audio/esp32/stream/start?mentor_id=" + mentorId;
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

  const size_t bufferSize = 16384;  // 16KB chunk size
  uint8_t *buffer = (uint8_t *)malloc(bufferSize);
  if (!buffer) {
    Serial.println("Failed to allocate memory for upload buffer");
    audioFile.close();
    return;
  }

  //String url = "http://10.237.39.242:3001/api/audio/esp32/stream/chunk/" + sessionId;
  String url = String(base) + "/api/audio/esp32/stream/chunk/" + sessionId;
  Serial.println("Uploading WAV file in chunks to: " + url);

  size_t bytesSent = 0;
  while (audioFile.available()) {
    size_t bytesToRead = audioFile.read(buffer, bufferSize);
    if (bytesToRead == 0) {
      break;  // End of file
    }

    // WiFiClient client;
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

  // WiFiClient client;
  WiFiClientSecure client;
  client.setCACert(root_ca);
  HTTPClient http;

  // String url = "http://10.237.39.242:3001/api/audio/esp32/stream/finalize/" + sessionId;
  String url = String(base) + "/api/audio/esp32/stream/finalize/" + sessionId;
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

String getUriPrefix(byte identifier) {
  switch (identifier) {
    case 0x00: return "";
    case 0x01: return "http://www.";
    case 0x02: return "https://www.";
    case 0x03: return "http://";
    case 0x04: return "https://";
    case 0x05: return "tel:";
    case 0x06: return "mailto:";
    default: return "";
  }
}

String extractIdFromUrl(String url) {
  int lastSlashIndex = url.lastIndexOf('/');
  if (lastSlashIndex == -1) {
    return "";
  }

  return url.substring(lastSlashIndex + 1);
}

String readMentorIdFromNFC() {
  if (!mfrc522.PICC_IsNewCardPresent() || !mfrc522.PICC_ReadCardSerial()) {
    return "";
  }

  // バッファとフラグの準備
  byte buffer[64]; // データ読み込み用
  bool readSuccess = false;
  String url = "";
  
  MFRC522::PICC_Type piccType = mfrc522.PICC_GetType(mfrc522.uid.sak);
  if (piccType == MFRC522::PICC_TYPE_MIFARE_1K) {
    // NFC Forum Key (D3 F7 D3 F7 D3 F7) をセット
    MFRC522::MIFARE_Key key;
    byte keyBytes[] = {0xD3, 0xF7, 0xD3, 0xF7, 0xD3, 0xF7};
    for (byte i = 0; i < 6; i++) key.keyByte[i] = keyBytes[i];

    // セクタ1の認証 (Trailer Block 7)
    MFRC522::StatusCode status = mfrc522.PCD_Authenticate(MFRC522::PICC_CMD_MF_AUTH_KEY_A, 7, &key, &(mfrc522.uid));
    
    if (status == MFRC522::STATUS_OK) {
      byte size = 18; // バッファサイズ変数はポインタ渡しで書き換わるので注意
      byte temp[18];

      // Block 4, 5, 6 を読み込んで連結
      if (mfrc522.MIFARE_Read(4, temp, &size) == MFRC522::STATUS_OK) memcpy(buffer, temp, 16);
      size = 18; // リセット
      if (mfrc522.MIFARE_Read(5, temp, &size) == MFRC522::STATUS_OK) memcpy(buffer + 16, temp, 16);
      size = 18;
      if (mfrc522.MIFARE_Read(6, temp, &size) == MFRC522::STATUS_OK) memcpy(buffer + 32, temp, 16);
      
      readSuccess = true;
    } else {
      Serial.println("Auth Failed (Is this a formatted tag?)");
    }
  }
  
  else if (piccType == MFRC522::PICC_TYPE_MIFARE_UL) {
    byte size = 18;
    byte temp[18];

    // Page 4から12バイト分ずつ読み込み (NTAGは1回のReadで4ページ=16バイト返る)
    if (mfrc522.MIFARE_Read(4, temp, &size) == MFRC522::STATUS_OK) memcpy(buffer, temp, 16);
    if (mfrc522.MIFARE_Read(8, temp, &size) == MFRC522::STATUS_OK) memcpy(buffer + 16, temp, 16);
    if (mfrc522.MIFARE_Read(12, temp, &size) == MFRC522::STATUS_OK) memcpy(buffer + 32, temp, 16);
    
    readSuccess = true;
  }

  if (readSuccess) {
    int index = -1;
    
    // NDEFメッセージの開始位置(0x03)を探す
    for(int i=0; i<16; i++) {
      if(buffer[i] == 0x03) {
        index = i;
        break;
      }
    }

    if (index != -1) {
      index++; // Skip 0x03
      byte len = buffer[index++];
      if(len == 0xFF) index += 2; // Long format skip

      index++; // Skip Header (D1 etc)
      byte typeLen = buffer[index++];
      byte payloadLen = buffer[index++];
      char type = buffer[index++];

      if (type == 'U') {
        byte protocol = buffer[index++];
        url = getUriPrefix(protocol);
        
        int bodyLen = payloadLen - 1;
        for (int i = 0; i < bodyLen; i++) {
          url += (char)buffer[index++];
        }

        Serial.print("URL: ");
        Serial.println(url);
        
      } else {
        Serial.println("Format Error: Not a URL record");
      }
    } else {
      Serial.println("Format Error: No NDEF data found");
    }
  }

  // urlからidをパース
  String mentorId = extractIdFromUrl(url);

  mfrc522.PICC_HaltA();
  mfrc522.PCD_StopCrypto1();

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
  pinMode(BUZZER_PIN, OUTPUT);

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
  playPreparedSound();
}

void loop() {
  // Check the button state
  bool button_pressed = digitalRead(BUTTON_PIN);

  // --- Start Recording ---
  if (button_pressed && !is_recording && !tagId.isEmpty()) {
    is_recording = true;
    total_bytes_recorded = 0;

    Serial.println("Starting recording...");

    playOkSound();
    startBlinking(WHITE_PIN, 0, 300);
    // 録音に入ると困るから遅らせる
    delay(100);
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

    playPreparedSound();
    digitalWrite(GREEN_PIN, HIGH);
    if (WiFi.status() == WL_CONNECTED) {
      String sessionId = startStreaming(tagId);
      if (!sessionId.isEmpty()) {
        uploadWavFile(sessionId, current_file_path);
        finalizeStreaming(sessionId);
        playSuccessSound();
        startBlinking(GREEN_PIN, 2000, 50);
      } else {
        digitalWrite(GREEN_PIN, LOW);
        playErrorSound();
        startBlinking(RED_PIN, 2000, 200);
        Serial.println("Failed to get session ID. Upload aborted.");
      }
    } else {
      digitalWrite(GREEN_PIN, LOW);
      playErrorSound();
      startBlinking(RED_PIN, 2000, 200);
      Serial.println("WiFi not connected. Skipping upload.");
    }
    digitalWrite(WHITE_PIN, HIGH);
    mfrc522.PCD_SoftPowerUp();
    tagId = "";
    Serial.println("Let's restart!");
  }

  if (!button_pressed && !is_recording) {
    tagId = readMentorIdFromNFC();
    if (!tagId.isEmpty()) {
      digitalWrite(WHITE_PIN, LOW);
      playOkSound();
      startBlinking(GREEN_PIN, 3000, 500);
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

void beepTask(void *pvParameters) {
  // パラメータを受け取り、ローカル変数にコピー
  BeepParams *params = (BeepParams *)pvParameters;
  const Beep *sequence = params->sequence;
  int count = params->count;

  // パラメータ構造体のメモリを解放
  delete params;

  pinMode(BUZZER_PIN, OUTPUT);
  Serial.printf("Beep task started for pin %d.\n", BUZZER_PIN);

  // シーケンスを順番に再生
  for (int i = 0; i < count; i++) {
    if (sequence[i].on_ms > 0) {
      digitalWrite(BUZZER_PIN, HIGH);
      vTaskDelay(sequence[i].on_ms / portTICK_PERIOD_MS);
    }
    if (sequence[i].off_ms > 0) {
      digitalWrite(BUZZER_PIN, LOW);
      vTaskDelay(sequence[i].off_ms / portTICK_PERIOD_MS);
    }
  }

  // 終了処理
  digitalWrite(BUZZER_PIN, LOW);
  Serial.printf("Beep task for pin %d finished. Deleting task.\n", BUZZER_PIN);

  vTaskDelete(NULL);  // タスク自身を削除
}

void playBeepSequence(const Beep *sequence, int count) {
  // タスクに渡すためのパラメータ構造体を動的に確保
  BeepParams *params = new BeepParams{ sequence, count };

  xTaskCreate(
    beepTask,     // 実行するタスク関数
    "Beep Task",  // タスクの名前
    2048,         // スタックサイズ
    params,       // タスクに渡すパラメータ
    2,            // タスクの優先度
    NULL          // タスクハンドル (ワンショットなので不要)
  );
}

void playSuccessSound() {
  int count = sizeof(success_sequence) / sizeof(Beep);
  playBeepSequence(success_sequence, count);
}

void playErrorSound() {
  int count = sizeof(error_sequence) / sizeof(Beep);
  playBeepSequence(error_sequence, count);
}

void playPreparedSound() {
  int count = sizeof(prepared_sequence) / sizeof(Beep);
  playBeepSequence(prepared_sequence, count);
}

void playOkSound() {
  int count = sizeof(ok_sequence) / sizeof(Beep);
  playBeepSequence(ok_sequence, count);
}