#!/usr/bin/env python3
# Word-level lyric timestamps (faster-whisper lokal, tanpa jaringan).
# Usage:
#   python transcribe_lyrics.py assets/edit.wav [model_dir|size] [--prompt "lirik resmi"] [--json assets/word_timings.json]
# Default model: $P/models/faster-whisper-tiny bila ada, kalau tidak "tiny".
# Selalu kirim lirik resmi milih pengguna lewat --prompt supaya Whisper menempel kata yang diucapkan.
import argparse
import json
import os
from pathlib import Path

parser = argparse.ArgumentParser(description="Word-level lyric alignment via faster-whisper")
parser.add_argument("audio", help="Path to edit.wav")
project = Path(os.environ.get("P", str(Path.home() / "workspace/production-video")))
tiny = project / "models" / "faster-whisper-tiny"
parser.add_argument("model", nargs="?", default=str(tiny) if tiny.is_dir() else "tiny",
                    help="Path model CTranslate2 atau ukuran model (default: faster-whisper-tiny lokal)")
parser.add_argument("--prompt", default="", help="Lirik resmi dari pengguna untuk memandu ejaan")
parser.add_argument("--lang", default=None, help="Kode bahasa ISO opsional (mis. en, id)")
parser.add_argument("--json", dest="json_out", default="", help="Simpan word_timings.json")
args = parser.parse_args()

if args.json_out and Path(args.json_out).exists():
    parser.error('Timestamp sudah ada, gunakan nama baru')
if not Path(args.audio).is_file():
    parser.error(f'audio tidak ada: {args.audio}')
from faster_whisper import WhisperModel
m = WhisperModel(args.model, device="cpu", compute_type="int8", cpu_threads=1, num_workers=1, local_files_only=True)
opts = dict(word_timestamps=True, vad_filter=False, beam_size=1)
if args.prompt.strip():
    opts["initial_prompt"] = args.prompt.strip()
if args.lang:
    opts["language"] = args.lang

import subprocess
import numpy as np

pcm = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-i', str(Path(args.audio).resolve()),
                      '-map', '0:a:0', '-ac', '1', '-ar', '16000', '-f', 's16le', 'pipe:1'],
                     stdout=subprocess.PIPE, check=True).stdout
audio = np.frombuffer(pcm, dtype='<i2').astype(np.float32) / 32768.0
if not audio.size or not audio.any():
    parser.error('Audio kosong atau senyap')
segs, info = m.transcribe(audio, **opts)
print("lang", info.language, info.language_probability)

all_words = []
for s in segs:
    print(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text}")
    parts = []
    for idx, w in enumerate(s.words or []):
        word = w.word.strip()
        t0, t1 = float(w.start), float(w.end)
        # Clamp Whisper's well-known silence smear on 1-3 char segment-opening words (e.g. "I@3.02-3.90")
        clamped = False
        if idx == 0 and len(word) <= 3 and (t1 - t0) > 0.50:
            t0 = round(max(t0, t1 - 0.35), 2)
            clamped = True
        flag = "*" if clamped else ""
        parts.append(f"{word}@{t0:.2f}-{t1:.2f}{flag}")
        all_words.append({"word": word, "t0": round(t0, 2), "t1": round(t1, 2), "clamped": clamped})
    print("   ", " ".join(parts))

if not all_words:
    parser.error('Tidak ada kata terdeteksi')
if args.json_out:
    Path(args.json_out).parent.mkdir(parents=True, exist_ok=True)
    with open(args.json_out, "x", encoding="utf-8") as f:
        json.dump({"language": info.language, "words": all_words}, f, indent=2, ensure_ascii=False)
    print(f"Saved {len(all_words)} word timings -> {args.json_out}")
