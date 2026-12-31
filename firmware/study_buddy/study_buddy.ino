#include <WiFi.h>
#include <WiFiClient.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include "secrets.h"

const int PIN_SDA = 8;
const int PIN_SCL = 9;
const int OLED_ADDRESS = 0x3C;
const int NOTIFY_MINUTES = 15;
const unsigned long POLL_MS = 30000;

Adafruit_SSD1306 oled(128, 64, &Wire, -1);

void showMessage(const String &big, const String &small) {
  oled.clearDisplay();
  oled.setCursor(0, 0);
  oled.setTextSize(2);
  oled.println(big);
  oled.setTextSize(1);
  oled.println();
  oled.println(small);
  oled.display();
}

void fetchAndShow() {
  WiFiClient plainClient;
  WiFiClientSecure secureClient;
  secureClient.setInsecure();  // Demo saja: sertifikat server belum dicek.

  HTTPClient http;
  String url = API_URL;
  if (url.startsWith("https")) {
    http.begin(secureClient, url);
  } else {
    http.begin(plainClient, url);
  }
  http.addHeader("Authorization", String("Bearer ") + DEVICE_TOKEN);

  int status = http.GET();
  if (status != 200) {
    showMessage("Oops", "Server error " + String(status));
    http.end();
    return;
  }

  JsonDocument doc;
  DeserializationError error = deserializeJson(doc, http.getString());
  http.end();
  if (error) {
    showMessage("Oops", "Data tidak terbaca");
    return;
  }

  int minutesLeft = doc["minutesLeft"] | -1;
  const char *title = doc["title"] | "";

  if (minutesLeft >= 0 && minutesLeft <= NOTIFY_MINUTES) {
    showMessage(String(minutesLeft) + " menit", title);
  } else {
    showMessage("Aman", "Belum ada agenda");
  }
}

void setup() {
  Serial.begin(115200);
  Wire.begin(PIN_SDA, PIN_SCL);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, OLED_ADDRESS)) {
    Serial.println("OLED tidak ketemu, cek wiring dan alamat I2C");
  }
  oled.setTextColor(SSD1306_WHITE);

  showMessage("Halo!", "Konek WiFi...");
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
  }
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    fetchAndShow();
    delay(POLL_MS);
  } else {
    showMessage("Oops", "WiFi putus");
    WiFi.reconnect();
    delay(5000);
  }
}
