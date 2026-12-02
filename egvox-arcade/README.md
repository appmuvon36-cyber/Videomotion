# EGVOX ARCADE — video motion graphic edukasi Egocentric Video & Marketplace EgvoX

Gaya **Microgame Frenzy** · 1920×1080 · 24 fps · 4:08 · Bahasa Indonesia · 16 scene voice-over · logo resmi · mockup UI/UX

| File | Isi |
|---|---|
| `egvox-arcade.mp4` | film final (−14 LUFS) |
| `poster.jpg` | poster |
| `storyboard/storyboard.jpg` | storyboard 18 shot (dirender dari kode film) |
| `TREATMENT.md` | naskah/treatment: struktur, beat sheet, cue map, desain suara |
| `subtitles_id.srt` | kata perintah + kartu host (sudah terbakar di gambar) |
| `CREDITS` | aset pihak ketiga (font) dan lisensinya |
| `index.html`, `*.js`, `mix.py` | sumber film (canvas 2D) dan score/foley prosedural |
| `build.sh` | render ulang satu perintah (butuh library Lemo-Opuscar, Chrome, ffmpeg) |

Alur edukasi: kamera kepala → kamera dada → POV egocentric → Capture Spec → rekam → consent (gagal) → upload privat →
label → QA independen (gagal, lalu benar) → rekrut tanpa harga publik → private offer tanpa chat → BOSS: kirim dataset.

VO → adegan (dari nama file VO = nomor kartu storyboard): setiap VO adalah satu blok di `timeline.js` (`B(n)`).
Blok berlangsung minimal sepanjang VO-nya (jeda panggung yang memanjang, microgame tetap). Ganti VO: taruh mp3 di
`assets/vo/voNN.mp3`, jalankan `tools/vo_trim.sh`, salin durasinya ke `VO` di `timeline.js`, lalu `build.sh`.
