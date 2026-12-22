# Production Lessons — Real Client Jobs (read before every new song)

These rules come from finished, client-approved jobs (ballad 43s, dark edit 32s, long ballad 64s).
Each one fixed a real revision request. Follow them so the first render is already the approved one.

---

## 1. Intake (what the buyer sends)

- **Song** arrives as `.mp3`, `.mp4` (TikTok download) or a TikTok link. Extract audio with
  `ffmpeg -i <in> -ac 2 -ar 48000 assets/source.wav`.
- Default = the **whole clip** the buyer sent (25–65s). Only slice a climax if asked.
- Always add a short fade on the last 0.3–0.5s (`afade=t=out`) so the end never clicks; save
  `assets/edit.wav` + `assets/edit.mp3`.
- **Custom mood / look**: If the buyer requests a different mood (e.g., calm One Dark Pro vs. warm high-contrast TikTok-Pro), tune `PALETTE`, `darkFx`, `camBold`, and `statusBarBg` directly inside `choreography.js`.
- Make **one folder per song** (copy `templates/*` into it). Per-song engine tweaks must never
  change other songs' folders.

## 2. Lyrics & timing

- Word timestamps: `"$P/python-venv/bin/python" scripts/transcribe_lyrics.py assets/edit.wav --prompt "$(cat assets/lyrics.txt)" --json assets/word_timings.json`.
- Envelopes/BPM: `node scripts/extract_audio_beats.mjs --input assets/source.mp3 --start <sec> --duration <sec> --outdir assets`. Set `META.totalFrames` = `round(duration*120)`.
- **Whisper mishears Indonesian lyrics** (real cases: "berpagi"→"berbagi", "jalan"→"dalam",
  "perih"→"pilu"). After writing the code lines, list every corrected / uncertain word in your
  reply and ask the buyer to confirm. Wrong words are the #1 revision.
- Unknown song title: never guess the artist. Use a phrase from the lyric as the title and say so.

## 3. Branding = the song title, never the seller

- Videos made for a buyer must carry **no seller watermark**. Set `author` to the song title
  (e.g. `'LONELY DECEMBER'`), `brandTab` to `<song_title>.<ext>`, and also replace the brand in
  `EXPLORER_FILES` and the first `TERMINAL_LOGS` prompt (`<song>@dev ~/<song-slug> (main*) $ ...`).
- `META.author` is drawn in: titlebar, Explorer root, breadcrumbs, status bar `@`, Ln/Col bar,
  monitor chin. Before rendering, `grep -i` the choreography for any old brand string.

## 4. Code layout limits (the "code runs into the terminal" bug)

- Lines sit at `worldY = -lineIdx * 25`; the terminal panel starts at world Y `-485`.
  **Without scroll, max 19 lines** (index 0–18) fit above the terminal.
- Engine v10 has **VS Code-style scroll**: the caret line never goes below `META.scrollKeepRow`
  (default 14); finished lines spring up and fade under the tab bar. So a file can be any length.
  Long songs (60s+): ~30 lines, blank lines between verses, a repeated chorus wrapped in
  `loop { ... }` reads naturally.
- Keep each line ≤ ~41 columns including indent (Minimap divider).
- `squiggle.startChar/endChar`, `autocomplete.anchorChar`, `liveReplace.colStart` count
  columns **excluding the indent**.
- After any layout change, check stills at wide shots **and** the outro: the last line must stay
  above the terminal tab bar.

## 5. Color: text must be FULL COLOR

- A client rejected an ash/bone/steel monochrome palette: "teksnya full berwarna".
  Every token class gets a vivid hue (violet keywords, sky-blue functions, orange identifiers,
  yellow + cyan strings, teal, blood-red emotional words, indigo punctuation, gold brackets).
- Dark mood comes from the **grade**, not from gray text: `darkFx: 1.0` with `darkDesat: 0.0`.

## 6. Look knobs that were approved

| Knob | Approved value | Effect |
|---|---|---|
| `blurAmount` | 1.4 | slight-to-medium cinematic softness (DOF, motion blur, mist) |
| `monitorFx` | 1.0 | thin filmed-monitor: fine scanlines, rolling refresh band, faint flicker |
| `darkFx` | 1.0 | crushed toe, cold steel shadows, heavier vignette, more grain |
| `darkDesat` | 0.0 | keep code fully saturated |
| `camBold` | 1.7 | bolder handheld weave, harder impact punch, stronger kick breathing |

## 7. Camera direction vocabulary

- **"Like About You"** = calm: dist 240–340, yaw ±0.3, mostly `float` + `snapOut`, `camBold` 1.0.
- **"Kamera lebih berani" (bolder)** = dist 200–260 on lyrics, yaw ±0.40–0.55, roll ±0.10–0.14,
  a `whip` on nearly every phrase start, a `zolly` on each emotional word (3–4 per song),
  wide `snapOut` slam-outs (dist 520–620) at phrase turns, ~1 shot per 1–1.5s, `camBold` 1.7,
  impact `s ≥ 1.15` (that threshold triggers the handheld punch).
- **"Sedikit menjauh" (a little farther)** = scale every `dist` by a single factor (e.g.
  `CAM_PULL = 1.12`). "Sedikit" means 10–15%, not more. Keep the motion identical.
- **"Beda dari project lain"** = change the shot grammar (orbit direction, where the zollys land,
  wide/close rhythm), not just the numbers.
- Don't put two shots < 0.3s apart (jerky); the spring damper needs time.

## 8. QA & render routine

1. Snapshot 10–12 times (`?capture=1`, `window.__seek(t)`, `canvas.toDataURL`) covering hero
   words, autocomplete, live replace, wide shots, last line, outro. Tile them into one contact
   sheet with `ffmpeg -i seq_%02d.png -vf "scale=270:480,tile=6x2"` and inspect it.
2. Render master: `STUDIO_URL=http://127.0.0.1:4174/?capture=1 AUDIO_WAV=assets/edit.wav
   OUTPUT_MP4=exports/<slug>_fhd.mp4 FPS=60 node scripts/render.mjs`. Kecepatan pada VM tanpa GPU
   sekitar 1 frame/detik; 120 fps hanya dengan MemAvailable >= 2 GiB. Jalankan di background.
3. `node tiktok_prep.mjs <master> <slug>_vscode_TIKTOK_HD_60FPS.mp4`, check the verified JSON
   (1080x1920, 60/1, fastStartOk, duration), grab 1–2 frames from the final file.
- Give each song folder its own server port; if `EADDRINUSE`, pick another port and update
  `STUDIO_URL` and the `PORT` value for `server.mjs`.

## 9. Client revision loop

- Revisions are small and literal (one word, "a little farther", "full color", "remove my
  watermark"). Change exactly that, re-snapshot the affected moments, re-render both files,
  and report what changed plus what is still unverified.
- Expose the knob you changed (`darkFx`, `camBold`, `CAM_PULL`, `author`) in your reply so the
  buyer can tweak it next time without you.
