# Cara kerja bareng

Jangan push langsung ke `main`. Semua perubahan lewat branch dan Pull Request.

## Tiap mulai tugas

```bash
git switch main
git pull
git switch -c web/form-agenda
```

Awalan nama branch: `web/`, `firmware/`, `hardware/`, atau `docs/`.

## Tiap selesai tugas

```bash
git add .
git commit -m "Tambah form agenda"
git push -u origin web/form-agenda
```

Lalu di GitHub:

1. Klik **Compare & pull request** dan isi deskripsinya.
2. Minta satu orang review.
3. Merge, lalu hapus branch-nya.

## Aturan

- Satu branch untuk satu tugas kecil.
- Perubahan `docs/api.md` harus disetujui tim software dan hardware.
- Repo ini public. Password WiFi, token, dan API key cuma boleh ada di `secrets.h` atau `.env.local`.
- Kalau rahasia terlanjur ke-push, langsung ganti. Menghapus filenya tidak cukup karena masih ada di history.
