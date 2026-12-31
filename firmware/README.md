# Firmware

## Setup

1. Install Arduino IDE.
2. Di **Boards Manager**, install `esp32` dari Espressif Systems.
3. Di **Library Manager**, install `Adafruit SSD1306`, `Adafruit GFX Library`, dan `ArduinoJson` versi 7.
4. Di folder `study_buddy`, salin `secrets.example.h` jadi `secrets.h`, lalu isi.
5. Buka `study_buddy/study_buddy.ino`.
6. Pilih board **ESP32C3 Dev Module** dan nyalakan **USB CDC On Boot** supaya Serial Monitor jalan.
7. Upload.

## Kalau bermasalah

| Gejala | Coba |
|---|---|
| Layar gelap | Cek wiring, lalu ganti `0x3C` jadi `0x3D` |
| Stuck di `Konek WiFi` | Pakai hotspot HP di 2.4 GHz. WiFi kampus yang pakai username belum didukung |
| `Server error 401` | Samakan `DEVICE_TOKEN` di `secrets.h` dengan yang di web |
| `Server error -1` | Alamat API salah. Jangan pakai `localhost` |
| Upload gagal | Tahan tombol BOOT, colok USB, lalu upload lagi |

Koneksi HTTPS belum memverifikasi sertifikat server. Cukup untuk demo, belum untuk produk jadi.
