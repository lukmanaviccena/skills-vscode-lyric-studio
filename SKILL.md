# VS Code Lyric Studio — tipografi coding 3D OLED

Studio produksi video tipografi coding VS Code vertikal 9:16: monitor OLED melengkung 3D, lirik lagu sebagai TypeScript asli per kata, kamera Graph-Editor, ghost text Copilot, IntelliSense 3D, live replace, Error Lens, ending Terminal Dive, latar `#000000` murni. Render deterministik lewat Chrome resmi produksi + FFmpeg, lalu versi TikTok HD 60fps.

## Aturan Muse

- Baca `video_production` lewat `muse.skill_search` dan pakai setup persisten `~/workspace/production-video`. Jangan instal dependency, browser, atau font baru.
- Satu lagu = satu folder `$P/projects/<slug>/` (slug huruf kecil dan tanda hubung). Semua source, aset, stil, preview, dan ekspor tinggal di sana. Jangan membuat project kedua.
- Audio lagu datang dari pengguna: taruh di `assets/source.<ext>`. Jangan mengunduh dari YouTube atau layanan lain, jangan mengirim apa pun ke luar. Kalau audio belum ada, minta sekali lalu berhenti.
- Teks lirik dari pengguna (`assets/lyrics.txt`) atau transkripsi lokal di VM. Jangan memakai API lirik daring.
- Render memakai `REMOTION_BROWSER_PATH` (Chrome resmi) dengan SwiftShader, satu worker, `FPS` sesuai brief. `120` hanya bila MemAvailable ≥ 2 GiB; selain itu `60`. Jangan merender bersamaan dengan Whisper, build, atau encode lain.
- Hasil: `exports/<slug>_fhd.mp4` (master) dan `exports/<slug>_tiktok_hd.mp4`. Catat brief, lagu, potongan detik, FPS, font, dan lisensi aset di `project.json`.

## Kit

- `templates/engine.js`, `templates/index.html`, `templates/server.mjs`, `templates/assets/CascadiaCode.ttf` — disalin ke root project; `assets/edit.mp3` dan `assets/edit_envelopes.json` dibaca browser dari situ.
- `templates/choreography.template.js` — pola `choreography.js`.
- `scripts/extract_audio_beats.mjs` — potong bagian lagu, deteksi BPM + fase ketukan, hasilkan `edit.wav`, `edit.mp3`, `edit_envelopes.json` 120 Hz (FFmpeg + Node, tanpa npm).
- `scripts/lint_choreography.mjs` — Quality Gate v2.2 deterministik.
- `scripts/transcribe_lyrics.py` — faster-whisper lokal, timestamp per kata.
- `scripts/render.mjs` — renderer PNG → FFmpeg, still preview, dan verifikasi hasil.
- `scripts/tiktok_prep.mjs` — master → TikTok HD 60fps (blend shutter 2:1, H.264 High L4.2, Rec.709, FastStart).
- `references/` — `architecture-and-shaders.md`, `camera-choreography.md`, `tiktok-hd-delivery.md`, `anti-slop-doctrine.md`, `production-lessons.md`.

## Hukum visual (tidak bisa ditawar)

1. **Hitam OLED `#000000` murni, tanpa gradien.** Badan editor `#030406`. Jangan mengarang kabut abu atau latar neon.
2. **TypeScript ekspresif penuh warna, bukan pembungkus karaoke.** Setiap baris lirik ditulis sebagai TypeScript idiomatis dengan ≥ 5 kelas token (`kw`, `fn`, `obj`, `orange`, `danger`, `teal`, `strGold`, `strGreen`, `brGold`, `brViolet`), indentasi bervariasi (2 → 4 spasi), 1–2 baris kosong pemisah bait, `cursorColor` berbeda per baris. Jangan membungkus semua baris dengan `l("...")` atau `phrases.map(...)`.
3. **Hero bloom (`hero: 1.15–1.55`)** pada 8–14 kata puncak, dipasangkan dengan `ghostText`/`autocomplete`/`liveReplace` ber-`snapIn: true`.
4. **Tanpa slop, tanpa jedag-jedug.** Baca `references/anti-slop-doctrine.md`. Jangan memompa zoom tiap kick drum, jangan mengurung lirik di kotak transparan, jangan menyalin `CAMERA_SHOTS` atau `IMPACT_TIMES` dari lagu lain.
5. **Branding hanya di chrome IDE asli**: root Explorer, tab kedua `<artist>.ts`, titlebar, breadcrumb, prompt terminal, status bar `@BRAND`, dagu monitor. Untuk video pesanan klien, `META.author` adalah JUDUL LAGU, bukan watermark penjual.
6. **Kode tidak masuk panel terminal.** Maksimal 19 baris tanpa scroll (ideal 12–16 baris untuk 35–45 detik); lebih dari itu pakai `scrollKeepRow: 14`. Periksa baris terakhir pada wide shot dan outro.
7. **Audit visual sebelum render penuh**: contact sheet 12 frame `6×2` di seluruh bagian, IntelliSense, Live Replace, Terminal Dive, dan wide outro. Periksa gambarnya, bukan hanya angka.

## Alur produksi

### 1. Project dan aset

```bash
set -euo pipefail
source "$HOME/workspace/production-video/config/production.env"
K="$HOME/workspace/custom-skills/vscode_lyric_studio"
slug=lagu-contoh  # Ganti sesuai brief.
[[ "$slug" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]]
Q="$P/projects/$slug"
mkdir -p "$Q"/{src,assets,subtitles,config,work/tmp,previews,exports}
cp "$K/templates/engine.js" "$K/templates/index.html" "$K/templates/server.mjs" "$Q/"
cp "$K/templates/assets/CascadiaCode.ttf" "$Q/assets/"
cd "$Q"
export TMPDIR="$PWD/work/tmp" TMP="$PWD/work/tmp" TEMP="$PWD/work/tmp"
test -f assets/source.mp3 || test -f assets/source.wav || test -f assets/source.m4a
```

Durasi bawaan 32–40 detik bagian chorus/bridge yang ikonik, kecuali pengguna menyebut durasi lain atau memberi potongan 25–65 detik. Pilih `author` (JUDUL LAGU kapital), `title` (`<lagu>.ts`), `brandTab` (`<artis>.ts`), `fnName` (frasa lirik ikonik).

### 2. Potong lagu, BPM, envelope

```bash
set -euo pipefail
source "$HOME/workspace/production-video/config/production.env"
K="$HOME/workspace/custom-skills/vscode_lyric_studio"
node "$K/scripts/extract_audio_beats.mjs" --input assets/source.mp3 \
  --start 141.75 --duration 36 --outdir assets
```

Tambahkan fade masuk `0.15s` dan fade keluar `0.45s` pada `assets/edit.wav`, lalu buat ulang `assets/edit.mp3` supaya klip tidak berdentum.

### 3. Timestamp lirik

Lirik resmi dari pengguna (lingkungan lirik asli, tidak diterjemahkan, tidak diparafrase, urutan vokal kiri-ke-kanan):

```bash
set -euo pipefail
source "$HOME/workspace/production-video/config/production.env"
K="$HOME/workspace/custom-skills/vscode_lyric_studio"
"$P/python-venv/bin/python" "$K/scripts/transcribe_lyrics.py" assets/edit.wav \
  --prompt "$(cat assets/lyrics.txt)" --json assets/word_timings.json
```

Model bawaan `$P/models/faster-whisper-tiny`. Jangan menyalin timestamp lagu lain. Untuk lagu Indonesia, pertahankan kata Indonesia apa adanya (mis. `sudah.adakah("yang gantikanku")`), jangan diterjemahkan.

### 4. Tulis `src/choreography.js`

Baca `references/architecture-and-shaders.md` dan `references/camera-choreography.md`, lalu tulis tangan `choreography.js` mengikuti `templates/choreography.template.js`.

**A. TypeScript idiomatis + pemetaan lirik verbatim kiri-ke-kanan**

5–8 token per baris (satu token per kata nyanyian); jangan meremas 7 kata jadi 3 token, jangan meregangkan kata 1–2 huruf lebih dari 0.65 detik. Maksimal 1–2 titik per rantai; gabungkan kata kerja jadi `camelCase` (`dontWanna`, `cantBe`, `waitFor`, `illBe`, `idLike`, `everMind`). Gunakan alur TS asli (`const`, `let`, `if (...) {`, `else`, `while`, `await`, `return`, `&&`, `||`) minimal 2–4 konstruksi, indentasi `+2` hanya di dalam blok. Spasi setelah koma dan di sekitar operator.

```js
// ✅ TypeScript asli, urutan lirik utuh
// async function waitForYourLove() {
//   i.dontWanna("tiptoe");
//   butI.dontWanna("hide");
//   if (we.cantBe("friends")) {
//     butIdLikeToJust("pretend");
//     you.clingTo(your.papers, and.pens);
//   }
//   return love.illWaitFor(your.love);
// }
{
  num: '02', indent: 2, cursorColor: '#fbbf24',
  ghostText: { colStart: 15, text: '"fast learner");', tGhostStart: 1.92, tAccept: 2.34 },
  tokens: [
    tok('i', 'obj', 0.80, 1.15),
    tok('.', 'punct', 1.15, 1.25),
    tok('thought', 'fn', 1.45, 1.84, { hero: 0.85 }),
    tok('"fast learner"', 'strGold', 2.34, 3.40, { hero: 1.25, snapIn: true }),
    tok(');', 'brGold', 3.40, 3.54),
  ],
},
{ num: '05', blank: true, indent: 0, tokens: [] }, // jeda bait
```

**B. Kuota kerajinan mikro-UI**

`caretFlare: true`, `statusBarBg: '#d4a017'`, `statusBarDarkText: true`, `darkFx: 0.35`, `darkDesat: 0`, `blurAmount: 1.45`, `camBold: 1.65`, `cursorColor` bergantian (`#fbbf24`, `#fb7185`, `#2dd4bf`, `#34d399`, `#ff4d6d`). Wajib: ≥ 8 token `hero`, ≥ 2 `snapIn`, ≥ 2 `ghostText` + `[Tab]` (≥ 4 huruf, ditahan ≥ 0.35 detik), ≥ 4 blok seleksi cyan (`selectCol: '#2dd4bf'`, 0.8–1.8 detik), ≥ 2 `tooltip` (1.2–2.8 detik), ≥ 1 `autocomplete` 3D (≥ 3 item, `anchorChar <= 24`) dengan kamera ditarik (`dist: 345–385`, `panBiasY: -28…-38`), ≥ 1 `liveReplace` kata kontras (≥ 3 huruf), ≥ 1 `squiggle` + `badge`.

**C. Kamera organik dan impact**

Variasikan `dist` (212–268), `|yaw|` (0.18–0.46), `pitch` (-0.09…+0.05), `roll` (±0.05–0.11), `panBiasX` (10–26). `IMPACT_TIMES` naik dari verse (`s: 0.95–1.20`) ke chorus (`1.35–1.55`). Selipkan 1–2 flyover lebar (`dist: 540–580`) antarbait, `whip` pada ganti frasa, `zolly` (`fov` sampai 49°) pada kata puncak. Kepadatan: satu shot per 1.2–2.0 detik, tanpa celah > 2.5 detik atau < 0.30 detik.

**D. Terminal Dive penutup (3–4 detik terakhir, tepat setelah baris terakhir)**: `whip` ke `TERMINAL` (`panBiasY: -215`, `dist: 245–268`, `trackX: 0.15–0.20`, `panBiasX: -28…-48`), `TERMINAL_LOGS` mengetik `bun run <title>`, glitch 0.22 detik, error dibersihkan (`clearErrorAt`), cetak `✓ done — 0 errors`, lalu `snapOut` lebar (`dist: 690–790`).

`LINES` ≤ 19 baris tanpa scroll, tiap baris ≤ 41 karakter termasuk indentasi, dan timestamp tidak boleh tumpang tindih (`line[i].tEnd <= line[i+1].tStart`).

### 5. Quality Gate v2.2

```bash
set -euo pipefail
source "$HOME/workspace/production-video/config/production.env"
K="$HOME/workspace/custom-skills/vscode_lyric_studio"
node "$K/scripts/lint_choreography.mjs" src/choreography.js --lyrics assets/lyrics.txt
```

Perbaiki setiap `❌` sampai keluar `✅ ALL QUALITY GATES PASSED!` sebelum mengambil still atau render penuh.

### 6. Preview dan audit visual

```bash
set -euo pipefail
source "$HOME/workspace/production-video/config/production.env"
K="$HOME/workspace/custom-skills/vscode_lyric_studio"
PORT=4174 node server.mjs & SRV=$!
sleep 1
STILL_TIMES="1.0,4.0,8.0,12.0,16.0,20.0,24.0,28.0,31.0" \
STUDIO_URL="http://127.0.0.1:4174/?capture=1" node "$K/scripts/render.mjs"
ffmpeg -v error -y -pattern_type glob -i 'previews/still_*.jpg' \
  -vf "scale=270:480,tile=3x3" previews/contact_sheet.jpg
kill $SRV
```

Periksa contact sheet: tanpa error konsol/WebGL, ≥ 5 warna sintaks terlihat, hero bloom menyala, caret seimbang, branding rapi, minimap tidak menutup kode, dropdown IntelliSense tidak terpotong, latar hitam murni, baris terakhir bersih di atas panel terminal.

### 7. Render dan delivery

```bash
set -euo pipefail
source "$HOME/workspace/production-video/config/production.env"
K="$HOME/workspace/custom-skills/vscode_lyric_studio"
PORT=4174 node server.mjs & SRV=$!
sleep 1
STUDIO_URL="http://127.0.0.1:4174/?capture=1" AUDIO_WAV="$PWD/assets/edit.wav" \
OUTPUT_MP4="$PWD/exports/$(basename "$PWD")_fhd.mp4" FPS=60 node "$K/scripts/render.mjs"
kill $SRV
node "$K/scripts/tiktok_prep.mjs" "exports/$(basename "$PWD")_fhd.mp4" "exports/$(basename "$PWD")_tiktok_hd.mp4"
```

Perkiraan VM 4 vCPU tanpa GPU: sekitar 1 frame/detik; 36 detik pada 60 fps (±2160 frame) kira-kira 35–45 menit, 120 fps (±4320 frame) dua kali lipat. Hentikan proses lain dan pantau memori. FPS mengikuti brief; jangan menurunkan kualitas tanpa izin.

Verifikasi wajib:

```bash
ffprobe -v error -count_frames -show_entries stream=codec_name,width,height,avg_frame_rate,nb_read_frames:format=duration,size -of default=nw=1 exports/*_fhd.mp4
ffmpeg -v error -xerror -i exports/*_fhd.mp4 -f null -
ffmpeg -hide_banner -nostats -i exports/*_fhd.mp4 -filter_complex ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tail -2
```

- [ ] `1080x1920`, `60/1` (atau `120/1` bila diminta), frame = FPS × durasi, H.264 High, Rec.709, FastStart.
- [ ] Decode penuh bersih, audio tidak sunyi atau clipping, loudness ± −14 LUFS, true peak ≤ −1.5.
- [ ] Versi TikTok HD 60fps ≤ 72 MB.
- [ ] Tidak ada error konsol, tidak ada aset hilang, tidak ada file kerja tercecer.

## Available connectors

- Tidak ada connector wajib. Semua lokal: Chrome resmi, FFmpeg, faster-whisper di `$P/python-venv`.

## Alternatives for better results

- Tanpa WebGL yang andal: turunkan resolusi uji dan laporkan, jangan memaksa render 120 fps.
- Lirik tidak tersedia: pakai transkripsi lokal; jangan mengarang lirik atau menerjemahkan.
- RAM di bawah 1 GiB: tunda render penuh, kerjakan still dan lint lebih dulu.

## Jangan

- Jangan mengunduh lagu dari YouTube atau layanan lain; jangan mengirim audio, lirik, atau project ke luar.
- Jangan memakai API berbayar, mengunggah, atau memublikasikan hasil tanpa izin pengguna.
- Jangan menurunkan spesifikasi (FPS, resolusi, kualitas) tanpa memberi tahu pengguna.
