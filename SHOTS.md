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
| start | http://localhost:8080/?shot=start | Senja hari pertama. 6 bedengan sudah tertanam tahap berbeda (kecambah → siap panen), inventaris benih + panen terisi sebagian, Compost Bin sudah terbangun, pemain di jalur depan kanan pegang watering can, HUD lengkap, kompos 3. |
| day | http://localhost:8080/?shot=day | Siang teduh, hari ke-3. Semua bedengan tertanam tahap berbeda (kecambah → siap panen), inventaris benih + panen terisi, koin 68, indikator air/teduh/kompos di tiap bedengan, kalender Veil Spring. |
| night | http://localhost:8080/?shot=night | Malam, hari ke-4. Lentera + kunang-kunang menyala, Moonflower siap panen, Compost Bin terbangun, HUD + kalender lengkap. |
| build | http://localhost:8080/?shot=build | Mode build aktif, hari ke-5. Panel build tertutup rapi di bawah HUD (tidak keluar layar, tidak menumpuk HUD/pesan/label Shade House). Compost Bin + Shade House + Lantern terbangun, sprinkler di 2 bedengan, bedengan tahap berbeda, kalender musim. |

## Capture jujur (`?capture=1`)

Hanya bila parameter `?capture=1` ada pada URL staging, setelah frame
staging selesai dirender dan `window.__shotReady=true`, boot menyalin
piksel canvas game sendiri (1280×720) ke offscreen canvas lebar 1280
(rasio dipertahankan, tinggi 720), lalu membuat tautan unduh PERSISTEN
di DOM: elemen `<a id="shot-download">` dengan `href` = data URL JPEG
yang sama (kualitas 0.88), atribut `download` = nama file shot, teks
"DOWNLOAD SCREENSHOT", gaya besar kontras, fixed top-left di atas
canvas. Tautan TETAP ada di DOM — tidak auto-klik, tidak dihapus,
tidak pakai anchor transient — supaya browser cloud mendeteksinya dan
pengunduhan tersimpan. JPEG tetap dari canvas saja; tautan DOM tidak
masuk ke gambar. Tanpa `?capture=1` tidak ada tautan/unduh, gameplay
normal.

| Shot | URL capture | File unduhan |
|---|---|---|
| start | `/?shot=start&capture=1` | `moonshade-start.jpg` (1280×720) |
| day | `/?shot=day&capture=1` | `moonshade-day.jpg` (1280×720) |
| night | `/?shot=night&capture=1` | `moonshade-night.jpg` (1280×720) |
| build | `/?shot=build&capture=1` | `moonshade-build.jpg` (1280×720) |

Seed bisa diubah: `?shot=day&seed=7` — default seed 20261201 bila
parameter seed tidak ada. Frame staging dibekukan (jam tidak jalan)
supaya screenshot stabil; klik/keyboard tetap terpasang tapi jam
staging tidak maju selama frame dibekukan oleh boot.
