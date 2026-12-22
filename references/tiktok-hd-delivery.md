# TikTok HD 60fps Anti-Burik Delivery Specification

## Why Raw 120fps / High-Bitrate Uploads Look Blurry & Stuttery on TikTok

TikTok's web & mobile playback pipeline hard-caps video streams at **60fps** and enforces strict ingest compatibility:
- Uploading **120fps + H.264 Level 5.1** forces TikTok's server into an aggressive fallback re-encode (dropping alternate frames unevenly → visible stuttering/*patah-patah*, crushing dark `#000000` gradients/glows into blocky macro-artifacts → *burik*).
- Uploading files larger than **72 MB** on Android (or lacking FastStart `moov` atom placement) triggers heavy bitrate throttling.
- Third-party "upload hack" extensions that spoof TikTok API payloads (`video_fps: 144`, `disable_auto_bitrate`) or inject hidden caption mentions risk account shadowbans or bans and are **never** needed.

## The 100% Clean, Local Engineering Solution (`scripts/tiktok_prep.mjs`)

Always keep TWO deliverables:
1. **`*_120fps_fhd.mp4`**: Archive / desktop / YouTube Shorts master (`1080×1920`, `120fps`, CRF 14, AAC 320kbps).
2. **`*_TIKTOK_HD_60FPS.mp4`**: Dedicated TikTok upload master engineered to match TikTok's native HD ingest sweet spot so the platform preserves maximum sharpness and buttery motion:

| Parameter | Exact Setting | Why It Matters |
| :--- | :--- | :--- |
| **Frame Rate Conversion** | `tmix=frames=2:weights='2 1',select='not(mod(n,2))',setpts=N/60/TB` → **`60.00 fps CFR`** | Optical 2:1 weighted shutter blend converts 120fps into silky, natural 60fps motion without hard frame-drop judder or ghosting |
| **Resolution & Aspect** | `1080×1920`, `SAR 1:1` (`setsar=1:1`) | Native 9:16 TikTok HD — zero server rescaling |
| **Micro-Sharpening** | `unsharp=3:3:0.32:3:3:0.0` | Compensates cleanly for TikTok's post-upload low-pass soften on monospace code edges |
| **Codec & Level** | `libx264`, **High Profile**, **Level 4.2**, `preset slow`, `CRF 15` | Native hardware-decodable 1080p60 spec — avoids Level 5.1 fallback transcode |
| **Bitrate Ceiling** | `-maxrate 15M -bufsize 24M` | Keeps 30–40s dark edits crisp at ~10–14 Mbps (~45–65 MB, safely under Android's 72 MB wall) |
| **Dark-Scene Protection** | `aq-mode=3:aq-strength=1.1:deblock=-1,-1:psy-rd=1.05,0.10` | `aq-mode=3` allocates extra bits specifically to dark OLED areas, preventing gray blocking on `#000000` backgrounds |
| **GOP Structure** | `-g 120 -keyint_min 120 -sc_threshold 0 -bf 2` | Exact 2-second keyframe cadence expected by short-form CDNs |
| **Color Metadata** | Explicit `bt709 / bt709 / bt709` (`tv` range) in both VUI & container | Prevents washed-out blacks or shifted syntax colors on iOS/Android |
| **Audio** | AAC-LC `48000Hz` Stereo `256kbps` | Pristine broadcast-grade sync |
| **Container Hygiene** | `-map_metadata -1 -fflags +bitexact -movflags +faststart -brand isom` | Places `moov` cleanly before `mdat` (`ftyp → moov → mdat`) with zero junk tags |

## Upload Best Practices for Buyers

1. Upload **`*_TIKTOK_HD_60FPS.mp4`** directly (avoid sending through WhatsApp/Telegram compressed chat first — transfer via USB, AirDrop, Google Drive, or upload via TikTok Web Studio desktop).
2. In TikTok app / web post settings, toggle **Allow high-quality uploads** ON.
3. Verify the output log from `scripts/tiktok_prep.mjs` reports `fastStartOk: true`, `fps: '60/1'`, `codec: 'h264 High L4.2'`, and `sizeMB < 72`.
