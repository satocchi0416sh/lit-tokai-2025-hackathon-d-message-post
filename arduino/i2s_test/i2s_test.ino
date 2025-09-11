#include "driver/i2s.h"

// ============== I2S Pins ==============
#define I2S_WS_PIN 26   // LRCL, WS
#define I2S_SCK_PIN 25  // BCLK, SCK
#define I2S_SD_PIN 27   // DOUT, SD

// ============== I2S Configuration ==============
#define I2S_PORT I2S_NUM_0
#define I2S_SAMPLE_RATE 16000
#define I2S_BITS_PER_SAMPLE I2S_BITS_PER_SAMPLE_32BIT
#define I2S_CHANNEL_FORMAT I2S_CHANNEL_FMT_ONLY_LEFT
#define I2S_READ_BUFFER_SIZE 2048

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

void setup() {
  Serial.begin(115200);
  while (!Serial);

  init_i2s();

  Serial.println("Setup complete. Starting I2S read test...");
}

void loop() {
  uint8_t i2s_read_buf[I2S_READ_BUFFER_SIZE];
  size_t bytes_read = 0;

  // Read data from I2S
  esp_err_t result = i2s_read(I2S_PORT, i2s_read_buf, I2S_READ_BUFFER_SIZE, &bytes_read, portMAX_DELAY);

  if (result == ESP_OK && bytes_read > 0) {
    // Cast the buffer to 32-bit signed integers
    int32_t* samples = (int32_t*)i2s_read_buf;
    int num_samples = bytes_read / 4;

    // Print every 16th sample to the Serial Plotter
    for (int i = 0; i < num_samples; i += 16) {
      Serial.println(samples[i]);
    }
  } else if (result != ESP_OK) {
    Serial.printf("I2S read error: %d\n", result);
    delay(500); // Avoid flooding serial on error
  }
}
