# VS Code Lyric Studio untuk Muse

Uji offline: `python check.py`. Sertakan [pemberitahuan MIT](NOTICE.txt) dan lisensi font saat membagikan source.

Video tipografi coding VS Code vertikal 9:16: monitor OLED melengkung 3D, lirik lagu ditulis sebagai TypeScript asli per kata, kamera Graph-Editor, ghost text Copilot, IntelliSense 3D, live replace, Error Lens, ending Terminal Dive, latar hitam murni. Render deterministik lewat Chrome resmi produksi dan FFmpeg.

![Contact sheet](docs/assets/showcase_sheet.jpg)

## Isi

| Path | Isi |
|---|---|
| `SKILL.md`, `skill.yaml` | Kontrak skill Muse. |
| `templates/engine.js`, `templates/index.html` | Mesin WebGL dan studio preview/capture. |
| `templates/choreography.template.js` | Pola `src/choreography.js` per lagu. |
| `templates/server.mjs` | Server statis lokal untuk preview dan capture. |
| `templates/assets/` | Cascadia Code + `OFL.txt`. |
| `scripts/extract_audio_beats.mjs` | Potong lagu, BPM, fase ketukan, envelope 120 Hz. |
| `scripts/lint_choreography.mjs` | Quality Gate v2.2. |
| `scripts/transcribe_lyrics.py` | Timestamp lirik per kata dengan faster-whisper lokal. |
| `scripts/render.mjs` | Render deterministic PNG → FFmpeg, plus still preview. |
| `references/` | Arsitektur dan shader, koreografi kamera, doktrin anti-slop, pelajaran produksi. |

## Pasang di Muse

Salin repo ke `~/workspace/custom-skills/vscode_lyric_studio/` — `skill.yaml`, `SKILL.md`, `templates/`, `scripts/`, `references/` langsung di folder itu. Pastikan `muse.skill_search` menemukannya; skill ini `include_in_prompt: false`, jadi dipanggil lewat pencarian atau saat pengguna menyebutnya.

Profil CPU: SwiftShader 720×1280, 24 fps (maksimal 30), satu worker, satu MP4. Preview 360×640. Analisis audio 120 Hz tidak menambah frame video.

Tidak perlu instalasi npm tambahan: renderer memakai `puppeteer-core` dari tools produksi dan `REMOTION_BROWSER_PATH`, audio memakai FFmpeg, transkripsi memakai faster-whisper di `$P/python-venv`.

## Satu lagu, satu project

`~/workspace/production-video/projects/<slug>/` berisi `engine.js`, `index.html`, `server.mjs`, `assets/` (`source.*`, `lyrics.txt`, `edit.wav`, `edit_envelopes.json`, `word_timings.json`, `CascadiaCode.ttf`), `src/choreography.js`, `previews/`, `work/`, `exports/`. Jangan membuat project kedua untuk revisi yang sama.
