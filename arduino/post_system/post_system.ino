#include "FS.h"
#include "SD.h"
#include "SPI.h"
#include "driver/i2s.h"

// ============== I2S & SD Card Pins ============== 
// I2S
#define I2S_WS_PIN   26 // LRCL, WS
#define I2S_SCK_PIN  25 // BCLK, SCK
#define I2S_SD_PIN   27 // DOUT, SD

// SD Card (default VSPI)
#define SD_CS_PIN    5
#define SPI_MOSI_PIN 23
#define SPI_MISO_PIN 19
#define SPI_SCK_PIN  18

// ============== Recording Settings ============== 
#define RECORD_DURATION_SEC 5
const char* FILE_PATH = "/recording.wav";

// I2S Configuration
#define I2S_PORT I2S_NUM_0
#define I2S_SAMPLE_RATE 16000
#define I2S_BITS_PER_SAMPLE I2S_BITS_PER_SAMPLE_32BIT
#define I2S_CHANNEL_FORMAT I2S_CHANNEL_FMT_ONLY_LEFT
#define I2S_READ_BUFFER_SIZE 2048 // 2KB buffer

// WAV File Header
const int WAV_HEADER_SIZE = 44;

// Function Prototypes
void writeWavHeader(File file, int sampleRate, int bitsPerSample, int channels);
void updateWavHeader(File file, uint32_t totalDataSize);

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
    while (true);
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
    while (true);
  }
  Serial.println("I2S driver installed.");
}

void init_sd() {
  Serial.println("Initializing SD card...");
  SPI.begin(SPI_SCK_PIN, SPI_MISO_PIN, SPI_MOSI_PIN, SD_CS_PIN);
  if (!SD.begin(SD_CS_PIN)) {
    Serial.println("Card Mount Failed. Check wiring or card format.");
    while (true);
  }
  if (SD.cardType() == CARD_NONE) {
    Serial.println("No SD card attached");
    while (true);
  }
  Serial.println("SD card initialized.");
}

void recordWavFile(const char* path, int duration_sec) {
  Serial.printf("Starting %d-second recording to %s\n", duration_sec, path);

  File file = SD.open(path, FILE_WRITE);
  if (!file) {
    Serial.println("Failed to open file for writing.");
    return;
  }

  // Write a placeholder WAV header
  writeWavHeader(file, I2S_SAMPLE_RATE, 32, 1);

  // --- Start Recording Loop ---
  uint8_t i2s_read_buf[I2S_READ_BUFFER_SIZE];
  size_t bytes_read = 0;
  uint32_t total_bytes_recorded = 0;
  
  long start_time = millis();
  while (millis() - start_time < (duration_sec * 1000)) {
    esp_err_t result = i2s_read(I2S_PORT, i2s_read_buf, I2S_READ_BUFFER_SIZE, &bytes_read, portMAX_DELAY);
    if (result == ESP_OK && bytes_read > 0) {
      file.write(i2s_read_buf, bytes_read);
      total_bytes_recorded += bytes_read;
    } else {
      Serial.printf("I2S read error: %d\n", result);
    }
  }
  // --- End Recording Loop ---

  Serial.printf("Recording complete. Total bytes recorded: %u\n", total_bytes_recorded);

  // Update the WAV header with the correct file sizes
  updateWavHeader(file, total_bytes_recorded);
  
  file.close();
  Serial.println("File closed. Recording saved.");
}

void setup() {
  Serial.begin(115200);
  while (!Serial);

  init_sd();
  init_i2s();
  
  recordWavFile(FILE_PATH, RECORD_DURATION_SEC);
  
  Serial.println("Setup complete. ESP32 will restart in 10 seconds.");
  delay(10000);
  //ESP.restart();
}

void loop() {
  // The main logic is in setup() for this single-run example.
}

// Writes a basic 44-byte WAV header to the file
void writeWavHeader(File file, int sampleRate, int bitsPerSample, int channels) {
  byte header[WAV_HEADER_SIZE];
  
  header[0] = 'R'; header[1] = 'I'; header[2] = 'F'; header[3] = 'F';
  // [4-7] ChunkSize (will be updated later)
  header[8] = 'W'; header[9] = 'A'; header[10] = 'V'; header[11] = 'E';
  header[12] = 'f'; header[13] = 'm'; header[14] = 't'; header[15] = ' ';
  header[16] = 16; header[17] = 0; header[18] = 0; header[19] = 0; // Subchunk1Size (16 for PCM)
  header[20] = 1; header[21] = 0; // AudioFormat (1 for PCM)
  header[22] = channels; header[23] = 0;
  header[24] = (byte)(sampleRate & 0xff); header[25] = (byte)((sampleRate >> 8) & 0xff); header[26] = (byte)((sampleRate >> 16) & 0xff); header[27] = (byte)((sampleRate >> 24) & 0xff);
  long byteRate = sampleRate * channels * (bitsPerSample / 8);
  header[28] = (byte)(byteRate & 0xff); header[29] = (byte)((byteRate >> 8) & 0xff); header[30] = (byte)((byteRate >> 16) & 0xff); header[31] = (byte)((byteRate >> 24) & 0xff);
  header[32] = channels * (bitsPerSample / 8); header[33] = 0; // BlockAlign
  header[34] = bitsPerSample; header[35] = 0;
  header[36] = 'd'; header[37] = 'a'; header[38] = 't'; header[39] = 'a';
  // [40-43] Subchunk2Size (will be updated later)

  file.write(header, WAV_HEADER_SIZE);
}

// Updates the WAV header with the final file sizes
void updateWavHeader(File file, uint32_t totalDataSize) {
  uint32_t fileSize = totalDataSize + WAV_HEADER_SIZE - 8;
  
  // Seek to the ChunkSize field (offset 4) and write the file size
  file.seek(4);
  file.write((byte*)&fileSize, 4);
  
  // Seek to the Subchunk2Size field (offset 40) and write the data size
  file.seek(40);
  file.write((byte*)&totalDataSize, 4);
}