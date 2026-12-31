# Kontrak API

Ini kesepakatan antara tim software dan hardware. Ubah hanya kalau dua tim setuju.

## `GET /api/next`

Mengambil satu agenda terdekat. Device memanggilnya tiap 30 detik.

Header:

```
Authorization: Bearer <DEVICE_TOKEN>
```

### 200: ada agenda

```json
{ "title": "Belajar Kalkulus", "minutesLeft": 10 }
```

### 200: tidak ada agenda

```json
{ "title": "", "minutesLeft": -1 }
```

### 401: token salah

```json
{ "error": "unauthorized" }
```

| Field | Tipe | Keterangan |
|---|---|---|
| `title` | string | Nama agenda |
| `minutesLeft` | integer | Sisa menit, dihitung di server. `-1` kalau tidak ada agenda |

## Perilaku layar

| Kondisi | Tampilan OLED |
|---|---|
| `minutesLeft` 0 sampai 15 | Sisa menit dan nama agenda |
| `minutesLeft` di atas 15 atau `-1` | `Aman, belum ada agenda` |
| WiFi putus | `WiFi putus` |
| Server error atau token salah | `Server error` dan kodenya |

## Belum diputuskan

- [ ] Batas notif 15 menit tetap, atau bisa diatur user?
- [ ] Cara pairing device ke akun user
- [ ] Sumber agenda: input di web, Google Calendar, atau dua-duanya
