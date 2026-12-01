# Moonshade Conservatory

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/butuaon90/gardening-akun2/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/butuaon90/gardening-akun2/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Rumah kaca teduh saat senja. Kamu seorang penjaga kebun di conservatory
berkaca: tanam, siram, atur shade cloth, tabur kompos, dan panen sebelum
musim berganti. Beda dengan kebun cerah biasa — di sini teduh dan
kelembapan yang menentukan panen.

Akun: @dreamwv (Akun 2). Karya original, art prosedural digambar kode
sendiri, suara WebAudio prosedural, offline penuh, tanpa file eksternal.

## Cara main

- Gerak ke bedengan terdekat, lalu tanam / siram / panen di bedengan itu.
- Klik bedengan juga bisa: kosong = tanam, ada tanaman = siram, siap
  panen = panen. Klik strip benih di bawah untuk ganti benih.
- Akhiri hari dengan `N`: kelembapan turun semalam, kompos tetap, benih
  bertambah 1 tiap jenis tiap pagi. Musim berganti tiap 6 hari dan
  mempercepat satu tanaman favorit musim itu.

## Kontrol

| Tombol | Aksi |
|---|---|
| WASD / panah | Gerak |
| 1–5 | Pilih benih (Mooncap, Dusk Spinach, Veil Mint, Star Blueberry, Moonflower) |
| E | Tanam di bedengan terdekat |
| Space / F | Siram (watering can selalu di tangan) |
| Q | Panen (hanya kalau tahap Ready) |
| C | Tabur kompos ke bedengan |
| R | Geser shade cloth (terbuka → separuh → penuh) |
| Tab / B | Mode build on/off |
| 6–9 (mode build) | Beli Compost Bin / Shade House / Sprinkler / Night Lantern |
| N | Akhiri hari |
| Klik | Bedengan / strip benih |

## Mekanik khas: teduh, air & kompos

- **Teduh:** tiap tanaman punya teduh ideal (0 terbuka, 1 separuh, 2 penuh).
  Salah teduh = tumbuh melambat. Geser shade cloth per bedengan dengan `R`.
- **Kelembapan:** 0–100% per bedengan, terbawa antar hari. Terlalu kering
  tumbuh lambat, terlalu basah (>92%) bisa busuk. Siram menaikkan 36%
  (14% kalau sudah basah). Sprinkler menahan kelembapan semalam.
- **Kompos:** panen memberi +1 kompos; Compost Bin memberi +2 tiap pagi.
  Tabur kompos (maks 3/bedengan) mempercepat tumbuh 25% per takar dan
  menaikkan kualitas panen.
- **Malam:** Moonflower tumbuh jauh lebih cepat di malam hari, apalagi
  kalau Night Lantern sudah dibangun. Lentera & kunang-kunang muncul
  saat senja/malam.
- **Musim:** 4 musim × 6 hari. Tiap musim mempercepat 25% satu tanaman:
  Veil Spring → Mooncap, Lantern Summer → Star Blueberry,
  Ember Autumn → Veil Mint, Frost Winter → Moonflower.

## Tanaman

| Tanaman | Hari | Benih | Jual | Teduh ideal | Air ideal | Catatan |
|---|---|---|---|---|---|---|
| Mooncap | 2 | 3 | 8 | penuh | 78 | Jamur teduh, cepat |
| Dusk Spinach | 2 | 4 | 10 | separuh | 62 | Cepat, toleran |
| Veil Mint | 3 | 5 | 14 | penuh | 66 | Menengah, aromatik |
| Star Blueberry | 5 | 16 | 38 | separuh | 58 | Lambat, mahal |
| Moonflower | 6 | 22 | 55 | separuh | 50 | Mekar malam, termahal |

## Menjalankan

```
node serve.ts
```

Buka http://localhost:8080 — tambah `?shot=start|day|night|build` untuk
frame staging deterministik (lihat SHOTS.md).

## Struktur

- `game/src/moonshade-crops.js` — katalog tanaman & musim
- `game/src/moonshade-soil.js` — simulasi bedengan: lembap, teduh, kompos
- `game/src/moonshade-conservatory.js` — state & aksi pemain, jam hari/musim
- `game/src/moonshade-painter.js` — semua gambar canvas prosedural
- `game/src/moonshade-chimes.js` — suara WebAudio prosedural
- `game/src/moonshade-input.js` — keyboard + mouse
- `game/src/moonshade-staging.js` — staging deterministik ?shot=
- `game/src/moonshade-boot.js` — boot & loop utama
