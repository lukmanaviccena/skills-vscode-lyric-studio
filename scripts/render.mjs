#!/usr/bin/env node
// Renderer deterministik 1080x1920 lewat Chrome resmi produksi + FFmpeg.
// Frame = window.__seek(t), lalu canvas #stage -> PNG -> pipe ffmpeg (Rec.709, CRF 14, AAC 320k, -14 LUFS).
//
// Env:
//   STUDIO_URL   default http://127.0.0.1:4174/?capture=1  (server.mjs harus jalan di project)
//   AUDIO_WAV    default ./assets/edit.wav
//   OUTPUT_MP4   default ./exports/output_vscode_${FPS}fps_fhd.mp4
//   FPS          default 60   (120 didukung bila MemAvailable >= 2 GiB; VM tanpa GPU sebaiknya 60)
//   DURATION     default dari window.webContentStudio.meta.duration
//   STILL_TIMES  opsional: "0.8,3.2,12.0" -> hanya simpan JPEG still ke ./previews lalu keluar
import fs from 'node:fs/promises';
import path from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const CWD = process.cwd();
const WIDTH = Number(process.env.WIDTH || 1080);
const HEIGHT = Number(process.env.HEIGHT || 1920);
const FPS = Number(process.env.FPS || 60);
const STUDIO_URL = process.env.STUDIO_URL || 'http://127.0.0.1:4174/?capture=1';
const AUDIO_WAV = path.resolve(process.env.AUDIO_WAV || path.join(CWD, 'assets/edit.wav'));
const OUTPUT_MP4 = path.resolve(process.env.OUTPUT_MP4 || path.join(CWD, 'exports', `output_vscode_${FPS}fps_fhd.mp4`));
const STILL_TIMES = (process.env.STILL_TIMES || '').split(',').map((s) => s.trim()).filter(Boolean).map(Number).filter((n) => Number.isFinite(n) && n >= 0);

function memAvailableMiB() {
  try {
    const m = /MemAvailable:\s+(\d+) kB/.exec(readFileSync('/proc/meminfo', 'utf8'));
    return m ? Math.floor(Number(m[1]) / 1024) : null;
  } catch { return null; }
}

const P = process.env.P || '';
const modulePaths = [
  process.cwd(),
  ...(P ? [`${P}/tools/hf/node_modules`, `${P}/tools/hf`, `${P}/templates/remotion`, `${P}/node_modules`] : []),
  `${process.env.APPDATA || ''}/npm/node_modules`,
  '/usr/lib/node_modules',
].filter((p) => p && existsSync(p));
let pptr;
try { pptr = require.resolve('puppeteer-core', { paths: modulePaths }); }
catch { throw new Error(`puppeteer-core tidak ditemukan; dicek: ${modulePaths.join(', ')}`); }
const { default: puppeteer } = await import(pathToFileURL(pptr).href);

const chrome = process.env.REMOTION_BROWSER_PATH || process.env.CHROME;
assert.ok(chrome && existsSync(chrome), 'REMOTION_BROWSER_PATH tidak valid');
if (!STILL_TIMES.length) await fs.access(AUDIO_WAV);

const avail = memAvailableMiB();
if (avail !== null) {
  if (avail < 900) throw new Error(`MemAvailable ${avail} MiB < 900: tunda render, hentikan proses lain dulu`);
  if (FPS > 60 && avail < 2048) console.warn(`PERINGATAN: FPS ${FPS} dengan RAM tersedia ${avail} MiB; disarankan FPS=60.`);
}

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: [
    '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--hide-scrollbars', '--mute-audio', '--disable-background-networking', '--no-first-run',
  ],
});

let encoder = null;
let encoderExit = null;
let ffErr = '';

try {
  const page = await browser.newPage();
  await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/i.test(m.text())) errors.push(m.text()); });

  await page.goto(STUDIO_URL, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => window.webContentStudio?.ready === true, { timeout: 60000 });

  if (STILL_TIMES.length) {
    await fs.mkdir(path.join(CWD, 'previews'), { recursive: true });
    for (const t of STILL_TIMES) {
      const b64 = await page.evaluate((time) => {
        const diag = window.__seek(time);
        if (!diag?.finite) throw new Error('Non-finite camera/scene at t=' + time);
        return document.getElementById('stage').toDataURL('image/jpeg', 0.92).split(',')[1];
      }, t);
      if (errors.length) throw new Error('Browser error: ' + errors[0]);
      const out = path.join(CWD, 'previews', `still_${t.toFixed(2)}.jpg`);
      await fs.writeFile(out, Buffer.from(b64, 'base64'));
      console.log('still', out);
    }
    process.exit(0);
  }

  const metaDuration = await page.evaluate(() => Number(window.webContentStudio?.meta?.duration || 36));
  const DURATION = Number(process.env.DURATION || metaDuration);
  assert.ok(DURATION > 0, 'durasi tidak valid');
  const TOTAL_FRAMES = Math.round(FPS * DURATION);

  await page.evaluate((cfg) => window.webContentStudio.reset(cfg), { capture: true, width: WIDTH, height: HEIGHT, fps: FPS });
  await fs.mkdir(path.dirname(OUTPUT_MP4), { recursive: true });
  await fs.rm(OUTPUT_MP4, { force: true });

  const level = FPS > 60 ? '5.1' : '4.2';
  const ffArgs = [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(FPS), '-vcodec', 'png', '-i', 'pipe:0',
    '-i', AUDIO_WAV,
    '-map', '0:v:0', '-map', '1:a:0',
    '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv',
    '-c:v', 'libx264', '-profile:v', 'high', '-level:v', level, '-preset', 'medium', '-crf', '14',
    '-x264-params', 'aq-mode=3:aq-strength=1.05:colorprim=bt709:transfer=bt709:colormatrix=bt709',
    '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-r', String(FPS), '-frames:v', String(TOTAL_FRAMES),
    '-af', 'loudnorm=I=-14:TP=-1.5',
    '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-ac', '2',
    '-shortest', '-movflags', '+faststart',
    OUTPUT_MP4,
  ];

  encoder = spawn('ffmpeg', ffArgs, { windowsHide: true, stdio: ['pipe', 'ignore', 'pipe'] });
  encoder.stderr.on('data', (d) => { ffErr = (ffErr + d.toString()).slice(-8000); });
  encoder.stdin.on('error', () => {});
  const encoderDone = new Promise((resolve) => {
    encoder.on('error', (e) => { encoderExit = -1; resolve({ code: -1, err: e.message }); });
    encoder.on('close', (code) => { encoderExit = code; resolve({ code }); });
  });

  const tStart = performance.now();
  const reportEvery = Math.max(1, Math.floor(TOTAL_FRAMES / 10));

  for (let frame = 0; frame < TOTAL_FRAMES; frame++) {
    if (encoderExit !== null) throw new Error('FFmpeg exited early: ' + ffErr);
    const time = frame / FPS;
    const b64 = await page.evaluate((t) => {
      const diag = window.__seek(t);
      if (!diag?.finite) throw new Error('Non-finite camera/scene at t=' + t);
      return document.getElementById('stage').toDataURL('image/png').split(',')[1];
    }, time);
    if (errors.length) throw new Error('Browser error: ' + errors[0]);

    const buf = Buffer.from(b64, 'base64');
    if (!encoder.stdin.write(buf)) await new Promise((res) => encoder.stdin.once('drain', res));
    if ((frame + 1) % reportEvery === 0 || frame === TOTAL_FRAMES - 1) {
      const elapsed = (performance.now() - tStart) / 1000;
      console.log(`Rendered ${frame + 1}/${TOTAL_FRAMES} (${(((frame + 1) / TOTAL_FRAMES) * 100).toFixed(1)}%) | ${elapsed.toFixed(1)}s | ${((frame + 1) / elapsed).toFixed(1)} render-fps`);
    }
  }

  encoder.stdin.end();
  const res = await encoderDone;
  if (res.code !== 0) throw new Error('FFmpeg failed: ' + (res.err || ffErr));

  const probe = spawnSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-show_format', '-of', 'json', OUTPUT_MP4], { encoding: 'utf8', windowsHide: true });
  const meta = JSON.parse(probe.stdout);
  const v = meta.streams.find((s) => s.codec_type === 'video');
  const a = meta.streams.find((s) => s.codec_type === 'audio');
  assert.equal(v.width, WIDTH, 'lebar salah');
  assert.equal(v.height, HEIGHT, 'tinggi salah');
  assert.equal(Number(v.nb_read_frames), TOTAL_FRAMES, 'jumlah frame salah');
  assert.ok(a, 'audio stream hilang');
  console.log('=== HASIL RENDER ===');
  console.log({
    output: OUTPUT_MP4,
    sizeMB: (Number(meta.format.size) / 1048576).toFixed(2),
    resolution: `${v.width}x${v.height}`,
    avgFrameRate: v.avg_frame_rate,
    readFrames: Number(v.nb_read_frames),
    duration: Number(v.duration).toFixed(4),
    color: `${v.color_space}/${v.color_transfer}/${v.color_primaries}`,
    audio: `${a.codec_name} ${a.sample_rate}Hz ${a.channels}ch`,
  });
} finally {
  if (encoder && encoderExit === null) { encoder.stdin.destroy(); encoder.kill(); }
  await browser.close();
}
