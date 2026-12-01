# SHOTS.md — Staging deterministik Moonshade Conservatory

Semua frame `?shot=` dibuat dari **seed tetap 20261201** dan stepping
**simulasi nyata** (`moonshadeStepBed` di `moonshade-soil.js`), bukan
gambar tempel. Staging hidup di `game/src/moonshade-staging.js`
(`moonshadeStageShot` + `moonshadeGrowBedTo`): tanam scripted, siram
ulang saat kering, geser shade cloth, lalu tumbuhkan tiap bedengan
sampai target tahap berbeda. Seed yang sama selalu memberi frame yang
sama. Tanpa `?shot=`, game mulai segar dan bisa dimainkan normal.

Jalankan dulu: `node serve.ts` (default port 8080).

| Shot | URL | Isi frame |
|---|---|---|
| start | http://localhost:8080/?shot=start | Senja awal hari. Rumah kaca + pemain pegang watering can, 6 bedengan siap tanam dengan teduh/lembap berbeda, HUD lengkap, kompos 2. |
| day | http://localhost:8080/?shot=day | Siang teduh, hari ke-3. Semua bedengan tertanam tahap berbeda (kecambah → siap panen), inventaris benih + panen terisi, koin 68, indikator air/teduh/kompos di tiap bedengan, kalender Veil Spring. |
| night | http://localhost:8080/?shot=night | Malam, hari ke-4. Lentera + kunang-kunang menyala, Moonflower siap panen, Compost Bin terbangun, HUD + kalender lengkap. |
| build | http://localhost:8080/?shot=build | Mode build aktif, hari ke-5. Compost Bin + Shade House + Lantern terbangun, sprinkler di 2 bedengan, bedengan tahap berbeda, daftar harga build di layar, kalender musim. |

Seed bisa diubah: `?shot=day&seed=7` — default seed 20261201 bila
parameter seed tidak ada. Frame staging dibekukan (jam tidak jalan)
supaya screenshot stabil; klik/keyboard tetap terpasang tapi jam
staging tidak maju selama frame dibekukan oleh boot.
