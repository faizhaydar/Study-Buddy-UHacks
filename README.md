# Study Buddy

Layar OLED kecil yang ditempel di laptop dan ngingetin kalau ada agenda yang sebentar lagi mulai. Dibuat untuk U-Hacks.

```
Website + agenda  →  API  →  ESP32 (WiFi)  →  OLED
```

## Isi repo

| Folder | Isi | Tim |
|---|---|---|
| [`web/`](web) | Website dan API (Next.js) | Software |
| [`firmware/`](firmware) | Kode ESP32 | Hardware |
| [`hardware/`](hardware) | Komponen, wiring, casing | Hardware |
| [`docs/api.md`](docs/api.md) | Format data antara web dan device | Dua-duanya |

## Mulai

```bash
git clone https://github.com/faizhaydar/Study-Buddy-UHacks.git
cd Study-Buddy-UHacks
```

### Web

Butuh [Node.js](https://nodejs.org) versi LTS.

```bash
cd web
npm install
cp .env.example .env.local
npm run dev
```

Isi `DEVICE_TOKEN` di `.env.local`, lalu buka http://localhost:3000.

### Firmware

Ikuti [`firmware/README.md`](firmware/README.md). Wiring ada di [`hardware/README.md`](hardware/README.md).

## Status

- [x] API dengan data palsu
- [ ] OLED menyala dan menampilkan teks
- [ ] OLED mengambil data dari API
- [ ] Agenda asli dari database atau Google Calendar
- [ ] Pairing device ke akun
- [ ] Casing

## Kerja bareng

Baca [`CONTRIBUTING.md`](CONTRIBUTING.md) sebelum mulai.

## Tim

| Nama | Bagian |
|---|---|
| | |
