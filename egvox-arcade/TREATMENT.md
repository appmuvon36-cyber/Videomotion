# EGVOX ARCADE: Treatment

**Gaya:** Microgame Frenzy (微游戏快闪) · **Format:** 1920×1080, 24 fps, sekitar 150 detik · **Bahasa:** Indonesia
**Topik:** Edukasi tentang Egocentric Video dan marketplace EgvoX (sumber: Master PRD v1.3)
**Audio:** tanpa voice-over (TTS tidak tersedia di workspace). Musik dan foley dibuat lewat kode. Teks edukasi tampil di kartu host.

## 1. Tiga kandidat struktur

1. **Satu hari Contributor, jam demi jam.** Setiap game mewakili satu jam (pagi pasang kamera, siang merekam, sore upload). Kelemahannya: Annotator, QA, dan Vendor jadi figuran, padahal mereka setengah dari edukasi marketplace.
2. **Dua pemain bergantian (Contributor vs Vendor).** Papan nyawa jadi tarik tambang. Kelemahannya: persaingan memberi kesan kedua pihak saling melawan, padahal EgvoX justru menghubungkan mereka.
3. **Estafet data (relay).** Hasil setiap game diserahkan ke game berikutnya: kamera terpasang → POV → klip → izin → upload privat → label → QA → rekrutmen → dataset. Rantai estafet ini sama persis dengan pipeline EgvoX (capture → upload privat → annotation → QA → delivery).

**Pilihan: nomor 3, estafet data.** Strukturnya adalah isi edukasinya sendiri: penonton melihat satu klip video berpindah tangan dari kamera di kepala sampai ke paket dataset. Kegagalan di tengah (rekam tanpa izin, QA memeriksa karya sendiri) adalah dua aturan PRD yang paling penting untuk diingat, dan *Failure becomes the solution* menutup film: kartu consent dari kegagalan pertama menjadi kepingan terakhir **Data Rights Manifest** di boss.

- **Pembuka:** langsung di dalam game, kata PASANG! sudah menghantam dan tangan krayon memasang kamera ke kepala. Setelah itu pull-back keluar dari layar: ternyata itu satu layar di panggung EGVOX ARCADE.
- **Penutup:** layar pendaftaran per peran (Contributor · Annotator · QA · Vendor · Enterprise), lalu panggung terlipat masuk ke viewfinder kamera, lampu REC padam.
- **Bentuk score:** groove funk yang naik tempo 104 → 120 → 136 → 150 BPM, satu instrumen warna per medium, satu jeda sunyi berisi detak jantung sebelum boss.

## 2. Logline dan arc

**Logline:** Raka, Video Contributor dengan kamera di kepala dan dada, harus mengoper satu klip egocentric melewati sebelas microgame yang makin cepat (izin, upload privat, label, QA, rekrutmen) sampai menjadi dataset yang diterima.

- **Setup:** apa itu egocentric video: kamera kepala, kamera dada, sudut pandang orang pertama.
- **Turn:** dua kegagalan mengajarkan aturan main: consent wajib dan QA harus independen. Baterai tinggal satu dan lampu panggung padam ke satu spotlight.
- **Ending:** Raka melakukannya dengan benar. Kartu consent yang dulu gagal menjadi Rights Manifest, dataset terkirim, CTA daftar.

## 3. Benchmark (hanya grammar genre party-microgame)

- **Dipelajari:** satu kata perintah + satu aksi + satu hasil, pergantian medium sebagai beat, nyawa sebagai UI, SPEED UP yang mempercepat semuanya, instant replay untuk kegagalan.
- **Tidak dipelajari:** nama, karakter, UI, microgame, atau musik dari game mana pun. Demo library (astronot) tidak dipakai sebagai struktur, cerita, atau properti.

## 4. Desain tetap

- **Home stage:** latar teal tua `#053b3f` dengan sunburst berputar. Aksen oranye `#FC840E`, kuning `#FDBA27`, teal `#04B8B4` (diturunkan dari token brand EgvoX). Warna sukses `#2EE59D` dan gagal `#FF4D5E` khusus untuk stempel dan baterai. Outline `#0c1416` 7 px, satu bayangan keras.
- **Frame-within-frame:** monitor arcade berbentuk *action camera* raksasa: bodi kotak, lensa di samping, lampu REC merah. Game dimainkan di layarnya (sekitar 42% lebar frame).
- **Nyawa:** baterai 3 bar. **Badge:** LEVEL 1-1 dan seterusnya. **Trigger:** tombol REC besar.
- **Host:** "Lensa", maskot kamera kotak dengan satu lensa sebagai mata. Mengangguk di setiap beat dan berhenti total saat baterai tinggal 1.
- **Hero:** Raka. Tiga tanda siluet yang selamat di semua medium: **kamera oranye di ikat kepala**, **harness X teal dengan kamera kotak di dada**, dan rambut jambul. Aksen yang mengikuti Raka di setiap medium adalah titik oranye kamera kepala.

## 5. Shot list dan beat sheet (detik kira-kira; sumber kebenaran: `timeline.js`)

| # | Waktu | Shot / medium | Framing · gerak | Alasan |
|---|---|---|---|---|
| G1 | 0–4,6 | **PASANG!** Krayon: tangan memasang kamera ke ikat kepala | medium close, mulai di dalam game | Hook: aturan menjelaskan dirinya sendiri |
| S | 4,6–12 | Pull-back dari layar ke panggung, judul EGVOX ARCADE, host menyapa | full → wide, pull-back | Skala: itu satu layar di sebuah show |
| G2 | ~13 | **KENCANGKAN!** Kertas potong: harness dada dikunci | medium, push-in lewat layar | Kamera di dada |
| G3 | ~22 | **LIHAT!** Tinta: POV kedua tangan memotong sayur, titik oranye di tepi | POV insert | Inilah egocentric |
| SU1 | ~33 | SPEED UP 1: slot reels | wide, reels | Akselerasi |
| G4 | ~42 | **BACA SPEC!** Blueprint: diagram mount kepala/dada, resolusi, FPS, consent | insert | Capture Specification |
| G5 | ~50 | **REKAM!** Pixel: gudang, Raka mengangkat kardus, REC berkedip | full | Aktivitas nyata |
| G6 | ~58 | **MINTA IZIN!** Riso: orang lain masuk frame, Raka lupa kartu izin → ✗ | medium, gagal + instant replay | Consent wajib |
| G7 | ~73 | **UNGGAH PRIVAT!** Terminal amber: brankas, SHA-256, tombol PUBLIK dikunci | screen insert | Raw video tidak pernah publik |
| SU2 | ~84 | SPEED UP 2 | reels | |
| G8 | ~91 | **LABEL!** Swiss: kotak label TANGAN / PISAU / WORTEL, segmen timeline | locked grid | Annotation |
| G9 | ~95 | **CEK!** Woodcut: Raka mencoba menge-QA klipnya sendiri → ✗, replay | close | QA independen |
| G9b | ~107 | **CEK!** lagi: QA Specialist lain, stempel LULUS | close → snap | Lakukan dengan benar |
| SU3 | ~111 | Lampu padam ke satu spotlight, baterai 1 berkedip, host diam | locked, gelap | Taruhan terakhir |
| G10 | ~118 | **REKRUT!** Pop art: kartu jasa freelancer, label harga dicoret, tombol Recruit Freelancer | medium | Tanpa harga publik |
| G11 | ~127 | **PILIH!** 1-bit: private offer: Terima / Counteroffer / Tolak, ikon chat dicoret | screen | Negosiasi terstruktur, tanpa chat |
| — | ~131 | Sunyi + detak jantung, satu nada | top spot | Napas sebelum klimaks |
| BOSS | ~132–142 | **KIRIM DATASET!** Tile flip: kepingan semua medium menyusun paket dataset; kartu consent menjadi Rights Manifest | wide → push → snap wide | Signature shot |
| S | ~142–147 | Dataset diterima, Contributor dibayar per unit yang diterima | wide | Release |
| END | ~147–157 | Papan daftar per peran + wordmark EgvoX + URL; panggung masuk viewfinder, REC padam | wide → iris kamera | Penutup bergema |

## 6. Cue map

- **R1 (G1–G3):** 104 BPM, game 8 beat (4,6 s), karakter 8 fps.
- **R2 (G4–G7):** 120 BPM, game 7 beat (3,5 s), karakter 10 fps.
- **R3 (G8–G9b):** 136 BPM, game 7 beat (3,1 s), karakter 12 fps.
- **R4 (G10–Boss):** 150 BPM, game 8 beat (3,2 s), karakter on ones (24 fps).
- **Setiap game:** brass stab + slam kata perintah di downbeat 1, tag ke pojok di beat 2, aksi di beat 3–6, hasil (✓/✗ dan stempel) di beat terakhir, shrink kembali ke layar 0,33 s.
- Kartu host muncul saat panggung dwell dan ditahan minimal (huruf ÷ 15 + 1,5) s.
- Speed-up: run brass naik dan kunci naik satu nada per ronde.

## 7. Tabel desain suara

| Bagian | Ambience | Foley utama | Musik |
|---|---|---|---|
| Panggung | dengung studio tipis | klik trigger, kartu flip, tepuk sparse, crack kaca saat baterai hilang | groove (kick, snare, ghost hat, slap bass) |
| Krayon | — | gesek lilin | + toy piano |
| Kertas potong | — | kresek kertas, klik buckle | + kalimba |
| Tinta | — | tetes basah, potong pisau | + seruling napas (shakuhachi-like) |
| Blueprint | — | tik mesin ketik | + typewriter ritme |
| Pixel | — | bit noise, beep REC | + arpeggio pulse |
| Riso | — | stempel, bonk gagal | + vibes |
| Terminal | — | relai teletype, beep kotak | + square beep |
| Swiss | — | snap kotak | + claves |
| Woodcut | — | thud ukiran, stempel | + koto (Karplus-Strong) |
| Pop art | — | pop, ratchet | + brass |
| 1-bit | — | klik tombol mac | + square |
| Boss | — | flip tile, whoosh, ding besar | semua lapisan, lalu release |
| Sunyi pra-boss | — | detak jantung, satu nada | groove berhenti |

## 8. Subtitle dan judul

- **Kata perintah:** Lilita One, putih dengan outline tinta tebal dan drop oranye, burst kuning di belakang, miring −4°. Slam 3 frame, lalu mengecil jadi tag pojok sebelum aksi pertama. Kata perintah juga ada di `subtitles_id.srt`, tidak dibakar dua kali.
- **Kartu host:** kartu membulat, Fredoka, ikon kamera kecil, di atas tumpukan panggung, tidak pernah menutupi layar game.
- **Teks di dalam game** memakai tipografi medium itu sendiri: krayon tulisan tangan, blueprint huruf teknik, terminal monospace, Swiss sans grotesk.
