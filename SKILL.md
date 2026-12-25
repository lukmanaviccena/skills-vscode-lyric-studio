# VS Code Lyric Studio — tipografi coding 3D OLED

Studio produksi video tipografi coding VS Code vertikal 9:16: monitor OLED melengkung 3D, lirik lagu sebagai TypeScript asli per kata, kamera Graph-Editor, ghost text Copilot, IntelliSense 3D, live replace, Error Lens, ending Terminal Dive, latar `#000000` murni. Render deterministik lewat Chrome resmi produksi + FFmpeg, satu MP4 siap unggah.

## Aturan Muse

- Baca `video_production` lewat `muse.skill_search` dan pakai setup persisten `~/workspace/production-video`. Jangan instal dependency, browser, atau font baru.
- Satu lagu = satu folder `$P/projects/<slug>/` (slug huruf kecil dan tanda hubung). Semua source, aset, stil, preview, dan ekspor tinggal di sana. Jangan membuat project kedua.
- Audio lagu datang dari pengguna: taruh di `assets/source.<ext>`. Jangan mengunduh dari YouTube atau layanan lain, jangan mengirim apa pun ke luar. Kalau audio belum ada, minta sekali lalu berhenti.
- Teks lirik dari pengguna (`assets/lyrics.txt`) atau transkripsi lokal di VM. Jangan memakai API lirik daring.
- Tanpa GPU: `REMOTION_BROWSER_PATH` dengan SwiftShader, satu worker. Default 720×1280 pada 24 fps, maksimal 30 fps. Jika brief melebihi batas, minta persetujuan untuk 30 fps. Hentikan Whisper sebelum render.
- Hasil: `exports/<slug>.mp4`. Catat spesifikasi, lagu, potongan, font dan lisensi di `project.json`. Gunakan nama baru untuk setiap revisi.

## Kit

- `templates/engine.js`, `templates/index.html`, `templates/server.mjs`, `templates/assets/CascadiaCode.ttf` — disalin ke root project; `assets/edit.wav` dan `assets/edit_envelopes.json` dibaca browser dari situ.
- `templates/choreography.template.js` — pola `choreography.js`.
- `scripts/extract_audio_beats.mjs` — potong bagian lagu, deteksi BPM + fase ketukan, hasilkan `edit.wav`, `edit_envelopes.json` 120 Hz (FFmpeg + Node, tanpa npm).
- `scripts/lint_choreography.mjs` — Quality Gate v2.2 deterministik.
- `scripts/transcribe_lyrics.py` — faster-whisper lokal, timestamp per kata.
- `scripts/render.mjs` — renderer PNG → FFmpeg, still preview, dan verifikasi hasil.
- `references/` — `architecture-and-shaders.md`, `camera-choreography.md`, `anti-slop-doctrine.md`, `production-lessons.md`.

## Hukum visual (tidak bisa ditawar)

1. **Hitam OLED `#000000` murni, tanpa gradien.** Badan editor `#030406`. Jangan mengarang kabut abu atau latar neon.
2. **TypeScript ekspresif penuh warna, bukan pembungkus karaoke.** Setiap baris lirik ditulis sebagai TypeScript idiomatis dengan ≥ 5 kelas token (`kw`, `fn`, `obj`, `orange`, `danger`, `teal`, `strGold`, `strGreen`, `brGold`, `brViolet`), indentasi bervariasi (2 → 4 spasi), 1–2 baris kosong pemisah bait, `cursorColor` berbeda per baris. Jangan membungkus semua baris dengan `l("...")` atau `phrases.map(...)`.
3. **Hero bloom (`hero: 1.15–1.55`)** pada 8–14 kata puncak, dipasangkan dengan `ghostText`/`autocomplete`/`liveReplace` ber-`snapIn: true`.
4. **Tanpa slop, tanpa jedag-jedug.** Baca `references/anti-slop-doctrine.md`. Jangan memompa zoom tiap kick drum, jangan mengurung lirik di kotak transparan, jangan menyalin `CAMERA_SHOTS` atau `IMPACT_TIMES` dari lagu lain.
5. **Branding hanya di chrome IDE asli**: root Explorer, tab kedua `<artist>.ts`, titlebar, breadcrumb, prompt terminal, status bar `@BRAND`, dagu monitor. Untuk video pesanan klien, `META.author` adalah JUDUL LAGU, bukan watermark penjual.
6. **Kode tidak masuk panel terminal.** Maksimal 19 baris tanpa scroll (ideal 12–16 baris untuk 35–45 detik); lebih dari itu pakai `scrollKeepRow: 14`. Periksa baris terakhir pada wide shot dan outro.
7. **Audit visual sebelum render penuh**: contact sheet 9 frame `3×3` di seluruh bagian, IntelliSense, Live Replace, Terminal Dive, dan wide outro. Periksa gambarnya, bukan hanya angka.

## Alur produksi

### 1. Project dan aset

Ganti `lagu-contoh` di setiap blok dengan slug project yang sama. Salin template hanya untuk project baru. Untuk revisi, gunakan folder yang sudah ada dan lewati blok pembuatan berikut. Gunakan `references/production-lessons.md` untuk memeriksa revisi.

```bash
set -euo pipefail
source "$HOME/workspace/production-video/config/production.env"
K="$HOME/workspace/custom-skills/vscode_lyric_studio"
slug=lagu-contoh  # Ganti sesuai brief.
[[ "$slug" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]]
Q="$P/projects/$slug"
mkdir "$Q"
mkdir -p "$Q"/{src,assets,work/tmp,previews,exports}
cp "$K/templates/engine.js" "$K/templates/index.html" "$K/templates/server.mjs" "$Q/"
cp "$K/templates/assets/"{CascadiaCode.ttf,OFL.txt} "$Q/assets/"
cd "$Q"
export TMPDIR="$PWD/work/tmp" TMP="$PWD/work/tmp" TEMP="$PWD/work/tmp"
cp "$K/NOTICE.txt" .
```

Durasi bawaan 32–40 detik bagian chorus/bridge yang ikonik, kecuali pengguna menyebut durasi lain atau memberi potongan 25–65 detik. Pilih `author` (JUDUL LAGU kapital), `title` (`<lagu>.ts`), `brandTab` (`<artis>.ts`), `fnName` (frasa lirik ikonik).

### 2. Potong lagu, BPM, envelope

Setelah folder dibuat, salin satu rekaman pengguna sebagai assets/source.mp3, assets/source.wav atau assets/source.m4a sesuai formatnya. Gunakan waktu potong yang sudah diverifikasi. Arsipkan dahulu hasil lama sebelum mengulang tahap ini.

```bash
set -euo pipefail
source "$HOME/workspace/production-video/config/production.env"
cd "$P/projects/lagu-contoh"
K="$HOME/workspace/custom-skills/vscode_lyric_studio"
sources=()
for f in assets/source.{mp3,wav,m4a}; do if [[ -s $f ]]; then sources+=("$f"); fi; done
[[ ${#sources[@]} == 1 ]] || { echo 'Siapkan tepat satu rekaman sumber.' >&2; exit 1; }
node "$K/scripts/extract_audio_beats.mjs" --input "${sources[0]}" \
  --start 40 --duration 36 --outro 4 --fade-in 0 --fade-out 0 --outdir assets
```

Contoh ini untuk potongan 40–76 detik dan penutup hening empat detik yang disetujui. Sesuaikan dengan brief. `--duration` mengukur bagian rekaman saja. `--outro` (default 0) menambahkan hening dan nol pada envelope tanpa menggeser timestamp. Gunakan jumlah keduanya untuk `META.duration`. Jika pengguna meminta durasi video tetap, sisihkan waktu penutup saat memilih potongan. Jangan memotong kata atau menambah durasi tanpa izin.

### 3. Timestamp lirik

Jika pengguna memberi lirik, simpan versi lengkap tanpa perubahan. Pilih bagian yang terdengar dalam klip sebagai assets/lyrics-clip.txt untuk memandu ejaan dan lint. Jangan memasukkan lirik seluruh lagu untuk satu potongan. Abaikan hasil Whisper di bagian hening dan periksa urutan serta pengulangan secara manual. Jika tidak, transkripsikan tanpa prompt. Jangan terjemahkan atau parafrase.

```bash
set -euo pipefail
source "$HOME/workspace/production-video/config/production.env"
cd "$P/projects/lagu-contoh"
K="$HOME/workspace/custom-skills/vscode_lyric_studio"
prompt=()
if [[ -s assets/lyrics-clip.txt ]]; then prompt=(--prompt "$(<assets/lyrics-clip.txt)"); fi
"$P/python-venv/bin/python" "$K/scripts/transcribe_lyrics.py" assets/edit.wav \
  "${prompt[@]}" --json assets/word_timings.json
```

Model bawaan `$P/models/faster-whisper-tiny`. Jangan menyalin timestamp lagu lain. Untuk lagu Indonesia, pertahankan kata Indonesia apa adanya (mis. `sudah.adakah("yang gantikanku")`), jangan diterjemahkan.

### 4. Tulis `src/choreography.js`

Baca `references/architecture-and-shaders.md` dan `references/camera-choreography.md`, lalu tulis tangan `choreography.js` mengikuti `templates/choreography.template.js`. Cocokkan `META.duration`, `bpm` dan `beatPhase` dengan `assets/edit_envelopes.json`. Jangan gunakan lagu contoh sebagai pengganti.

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

**D. Terminal Dive penutup (3–4 detik terakhir, tepat setelah baris terakhir)**: `whip` ke `TERMINAL` (`panBiasY: -215`, `dist: 245–268`, `trackX: 0.15–0.20`, `panBiasX: -28…-48`), `TERMINAL_LOGS` mengetik `bun run <title>`, glitch 0.22 detik, error dibersihkan (`clearErrorAt`), cetak `✓ done — 0 errors`, lalu `snapOut` lebar (`dist: 690–790`). Periksa still pada resolusi final saat teks lengkap. Pastikan prompt, nama berkas dan status utuh. Jika terpotong, pendekkan prefix terminal atau sesuaikan framing. Jika fokus masih di caret, sesuaikan RACK_FOCUS pada panel tanpa mengurangi DOF. Tahan pose kamera yang sama selama status dibaca. Selesaikan teks minimal 1,85 detik sebelum akhir, tahan kamera terminal setidaknya 0,5 detik sebelum fade 1,35 detik terakhir. Jika vokal masih aktif, prioritaskan kata terakhir dan minta persetujuan untuk memperpanjang penutup, jangan memotong lirik atau menggeser timestamp.

`LINES` ≤ 19 baris tanpa scroll, tiap baris ≤ 41 karakter termasuk indentasi, dan timestamp tidak boleh tumpang tindih (`line[i].tEnd <= line[i+1].tStart`).

### 5. Quality Gate v2.2

```bash
set -euo pipefail
source "$HOME/workspace/production-video/config/production.env"
cd "$P/projects/lagu-contoh"
K="$HOME/workspace/custom-skills/vscode_lyric_studio"
lyrics=assets/word_timings.json
if [[ -s assets/lyrics-clip.txt ]]; then lyrics=assets/lyrics-clip.txt; fi
node "$K/scripts/lint_choreography.mjs" src/choreography.js --lyrics "$lyrics"
```

Perbaiki setiap `❌` sampai keluar `✅ ALL QUALITY GATES PASSED!` sebelum mengambil still atau render penuh.

### 6. Preview dan audit visual

Sesuaikan waktu dengan durasi. Untuk revisi, arsipkan preview dan contact sheet terdahulu. Jangan menimpa project aktif.

```bash
set -euo pipefail
source "$HOME/workspace/production-video/config/production.env"
cd "$P/projects/lagu-contoh"
K="$HOME/workspace/custom-skills/vscode_lyric_studio"
PORT=4174 node server.mjs & SRV=$!
trap 'kill "$SRV" 2>/dev/null || true' EXIT
sleep 1
kill -0 "$SRV"
WIDTH=360 HEIGHT=640 STILL_TIMES="1.0,4.0,8.0,12.0,16.0,20.0,24.0,28.0,31.0" \
STUDIO_URL="http://127.0.0.1:4174/?capture=1" node "$K/scripts/render.mjs"
list=$(mktemp previews/stills.XXXXXXXX)
printf '%s\n' previews/still_*.jpg | sort -V | while IFS= read -r image; do
  [[ ${image##*/} =~ ^still_[0-9]+[.][0-9]{2}[.]jpg$ ]] || exit 1
  printf "file '%s'\n" "${image##*/}"
done > "$list"
[[ $(wc -l < "$list") == 9 ]]
ffmpeg -v error -n -f concat -safe 1 -i "$list" \
  -vf "scale=180:320,tile=3x3" -frames:v 1 previews/contact_sheet.jpg
```

Periksa contact sheet: tanpa error konsol/WebGL, ≥ 5 warna sintaks terlihat, hero bloom menyala, caret seimbang, branding rapi, minimap tidak menutup kode, dropdown IntelliSense tidak terpotong, latar hitam murni, baris terakhir bersih di atas panel terminal.

### 7. Render dan delivery

```bash
set -euo pipefail
source "$HOME/workspace/production-video/config/production.env"
cd "$P/projects/lagu-contoh"
K="$HOME/workspace/custom-skills/vscode_lyric_studio"
PORT=4174 node server.mjs & SRV=$!
trap 'kill "$SRV" 2>/dev/null || true' EXIT
sleep 1
kill -0 "$SRV"
unset DURATION STILL_TIMES
STUDIO_URL="http://127.0.0.1:4174/?capture=1" AUDIO_WAV="$PWD/assets/edit.wav" \
OUTPUT_MP4="$PWD/exports/$(basename "$PWD").mp4" FPS=24 node "$K/scripts/render.mjs"

```

Untuk 30 fps, sesuaikan `META.fps` dan `FPS=30`. Jangan ubah envelope audio 120 Hz. Sebelum render panjang, ukur waktu (RAM opsional) untuk klip 2 detik dengan `DURATION=2` dan nama keluaran terpisah. Berkas final sudah FastStart. Jangan encode dua kali.

### Sesi dan pemulihan

- Pakai Chrome non-root dengan sandbox. Hanya pada container Linux terisolasi yang mewajibkan root dan setelah meninjau kode serta aset lokal, jalankan satu perintah render dengan awalan `MUSE_VSCODE_TRUSTED_ROOT=1`. Ini menonaktifkan sandbox. Jangan simpan di CORE, profil atau konfigurasi global.
- Satu proses dan satu browser per project. Pastikan server lokal menyajikan project aktif. Jangan mengubah source atau aset selama render. Simpan log per revisi. Metrik VM opsional, hanya untuk laporan. Mulai tanpa ambang RAM, swap, CPU atau disk. Jangan menunggu atau menghentikan proses berdasarkan metrik tersebut.
- Setiap sekitar enam detik, renderer memeriksa decode, format dan jumlah frame video tanpa audio, lalu menyimpan segmen dan SHA-256 di work/segments-<hash>/. Bila terputus, jalankan perintah sama dari project yang sama. Hanya pasangan segmen dan checksum valid yang dipakai ulang. Arsipkan pasangan rusak atau tidak lengkap di luar cache sebelum mengulang. Jangan mengimpor segmen workaround lama. Gunakan nama baru bila ekspor sudah ada.
- Catat waktu startup, visual termasuk encoding, verifikasi, mux dan QA. Pisahkan frame baru dan reuse. renderFPS = frame baru / totalSeconds, visualFPS = frame baru / visualEncodeSeconds. Keduanya null jika semua frame dipakai ulang. Jangan pakai FPS segmen terakhir sebagai FPS final. verifySeconds mencakup verifikasi segmen baru. Pada log tiap segmen, evaluateMs sudah mencakup seekMs dan captureMs. captureMs dapat mencakup penantian WebGL selain pembacaan dan kompresi PNG. pipeMs mencakup dekode base64, tulis dan tunggu drain. encoderCloseMs hanya waktu penutupan, bukan total encode. Periksa dua sisi tiap sambungan, pergantian vokal, popup dan Terminal Dive sebelum fade pada ukuran ponsel. Jika baris terakhir terlalu gelap, geser fade setelah teks terbaca dan periksa ulang. Tandai repetisi, kata lemah dan token gabungan Whisper untuk konfirmasi pengguna. Jangan mengarang timestamp.

Verifikasi wajib:

```bash
set -euo pipefail
source "$HOME/workspace/production-video/config/production.env"
cd "$P/projects/lagu-contoh"
ffprobe -v error -count_frames -show_entries stream=codec_name,width,height,avg_frame_rate,nb_read_frames:format=duration,size -of default=nw=1 "exports/$(basename "$PWD").mp4"
ffmpeg -v error -xerror -i "exports/$(basename "$PWD").mp4" -f null -
ffmpeg -hide_banner -nostats -i "exports/$(basename "$PWD").mp4" -filter_complex ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tail -2
```

- [ ] 720×1280, 24/1 atau sesuai brief hingga 30 fps. Jumlah frame = pembulatan FPS × durasi. H.264 High, Rec.709, FastStart.
- [ ] Decode penuh bersih, audio tidak sunyi atau clipping. Ukur LUFS dan true peak. Pertahankan level edit.wav tanpa loudnorm atau perubahan gain tambahan kecuali diminta. Concat menyalin video dan mengodekan AAC sekali.

- [ ] Tidak ada error konsol, tidak ada aset hilang, tidak ada file kerja tercecer.

## Available connectors

- Tidak ada connector wajib. Semua lokal: Chrome resmi, FFmpeg, faster-whisper di `$P/python-venv`.

## Alternatives for better results

- Tanpa WebGL yang andal: hentikan render dan laporkan hasil uji SwiftShader.
- Lirik tidak tersedia: pakai transkripsi lokal; jangan mengarang lirik atau menerjemahkan.
- Bila proses gagal, catat exit code dan stderr. Pertahankan checkpoint yang valid.

## Jangan

- Jangan mengunduh lagu dari YouTube atau layanan lain; jangan mengirim audio, lirik, atau project ke luar.
- Jangan memakai API berbayar, mengunggah, atau memublikasikan hasil tanpa izin pengguna.
- Jangan menurunkan spesifikasi (FPS, resolusi, kualitas) tanpa memberi tahu pengguna.
