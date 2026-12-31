# Hardware

## Komponen

| Komponen | Jumlah | Catatan |
|---|---|---|
| ESP32-C3 SuperMini | 1 | WiFi 2.4 GHz saja |
| OLED 0.96" SSD1306 I2C, 128x64 | 1 | Alamat I2C biasanya `0x3C` |
| Kabel jumper | 4 | |
| Kabel USB-C data | 1 | Bukan kabel yang cuma bisa charging |

## Wiring

| OLED | ESP32-C3 |
|---|---|
| VCC | 3V3 |
| GND | GND |
| SDA | GPIO8 |
| SCL | GPIO9 |

Cek label pin di board masing-masing sebelum menyalakan. Urutan VCC dan GND di modul OLED bisa beda antar penjual.

## File desain

Simpan file PCB, casing, dan foto rakitan di folder ini.
