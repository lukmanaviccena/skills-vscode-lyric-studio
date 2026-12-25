#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';
import fs from 'node:fs/promises';
import path from 'node:path';
import { existsSync, readFileSync, statfsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { once } from 'node:events';

const require = createRequire(import.meta.url);
const CWD = process.cwd();
const WIDTH = Number(process.env.WIDTH || 720);
const HEIGHT = Number(process.env.HEIGHT || 1280);
const FPS = Number(process.env.FPS ?? 24);
assert.ok(Number.isInteger(FPS) && FPS >= 1 && FPS <= 30, 'FPS harus bilangan bulat 1–30');
assert.ok(Number.isInteger(WIDTH) && WIDTH >= 18 && WIDTH <= 1080 && WIDTH % 2 === 0 && HEIGHT % 2 === 0 && WIDTH * 16 === HEIGHT * 9, 'Gunakan ukuran genap 9:16, maksimal 1080x1920');
const STUDIO_URL = process.env.STUDIO_URL || 'http://127.0.0.1:4174/?capture=1';
const studio = new URL(STUDIO_URL);
assert.ok(studio.protocol === 'http:' && studio.hostname === '127.0.0.1' && studio.searchParams.get('capture') === '1', 'Gunakan server capture lokal');
const AUDIO_WAV = path.resolve(process.env.AUDIO_WAV || path.join(CWD, 'assets/edit.wav'));
const OUTPUT_MP4 = path.resolve(process.env.OUTPUT_MP4 || path.join(CWD, 'exports', `output_vscode_${HEIGHT}h_${FPS}fps.mp4`));
const STILL_TIMES = (process.env.STILL_TIMES || '').split(',').map((s) => s.trim()).filter(Boolean).map(Number);
assert(STILL_TIMES.every(n => Number.isFinite(n) && n >= 0), 'STILL_TIMES tidak valid');

const mib = 1024 ** 2;
const read = file => existsSync(file) ? readFileSync(file, 'utf8').trim() : '';
function guard(dir, min = 100) {
  const disk = statfsSync(dir);
  assert(disk.bavail * disk.bsize >= 5 * 1024 * mib, 'Ruang kosong kurang dari 5 GiB');
  if (process.platform !== 'linux') return;
  const info = read('/proc/meminfo');
  const kb = key => Number(info.match(new RegExp(`^${key}:\\s+(\\d+)`, 'm'))?.[1]) / 1024;
  let ram = kb('MemAvailable');
  const max = read('/sys/fs/cgroup/memory.max');
  const swap = read('/sys/fs/cgroup/memory.swap.max');
  if (Number(swap) > 0) assert(Number(swap) - Number(read('/sys/fs/cgroup/memory.swap.current')) >= 150 * mib, 'Swap cgroup kurang dari 150 MiB');
  if (max && max !== 'max') ram = Math.min(ram, (Number(max) - Number(read('/sys/fs/cgroup/memory.current'))) / mib);
  assert(Number.isFinite(ram), 'MemAvailable tidak terbaca');
  assert(swap === '0' || !kb('SwapTotal') || kb('SwapFree') >= 150, 'Swap tersisa kurang dari 150 MiB');
  if (ram < min) throw Object.assign(new Error('TERTUNDA RAM: ' + Math.floor(ram) + ' MiB, perlu ' + min), { lowRam: true });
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

const outputDir = STILL_TIMES.length ? path.join(CWD, 'previews') : path.dirname(OUTPUT_MP4);
await fs.mkdir(outputDir, {recursive: true});
const root = process.platform === 'linux' && process.getuid() === 0;
assert(!root || process.env.MUSE_VSCODE_TRUSTED_ROOT === '1', 'Gunakan Chrome non-root. Container terisolasi: baca SKILL.md sebelum opt-in.');
if (!STILL_TIMES.length) assert(!existsSync(OUTPUT_MP4), 'Output sudah ada: ' + OUTPUT_MP4);
const started = performance.now();
const seconds = since => (performance.now() - since) / 1000;
for (let retry = 0; ; retry++) {
  try { guard(outputDir, STILL_TIMES.length && WIDTH <= 360 ? 512 : 1024); break; }
  catch (e) {
    if (!e.lowRam || retry === 3) throw e;
    console.warn(e.message, 'cek ulang dalam 30 detik');
    await sleep(30000);
  }
}
const launch = performance.now();
const waitSeconds = (launch - started) / 1000;
let staging;

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: [
    ...(root ? ['--no-sandbox'] : []),
    '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--hide-scrollbars', '--mute-audio', '--disable-background-networking', '--no-first-run',
  ],
});

let encoder = null;
let encoderExit = null;
let ffErr = '';

async function render() {
  const page = await browser.newPage();
  await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
  const errors = [];
  const failed = new Promise((_, reject) => page.on('pageerror', reject));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/i.test(m.text())) errors.push(m.text()); });

  await Promise.race([failed, page.goto(STUDIO_URL, { waitUntil: 'load', timeout: 60000 })]);
  await Promise.race([failed, page.waitForFunction(() => window.webContentStudio?.ready === true, { timeout: 60000 })]);
  page.on('pageerror', (e) => errors.push(e.message));

  await page.evaluate(([w, h]) => {
    const canvas = document.getElementById('stage');
    canvas.width = w;
    canvas.height = h;
  }, [WIDTH, HEIGHT]);
  if (STILL_TIMES.length) {
    const duration = await page.evaluate(() => Number(window.webContentStudio?.meta?.duration));
    assert(STILL_TIMES.every(t => t < duration), 'Preview melewati akhir timeline');
    const names = STILL_TIMES.map(t => path.join(outputDir, 'still_' + t.toFixed(2) + '.jpg'));
    assert(new Set(names).size === names.length && !names.some(f => existsSync(f)), 'Nama preview ganda atau sudah ada');
    for (const t of STILL_TIMES) {
      guard(outputDir, 100);
      const b64 = await page.evaluate((time) => {
        const diag = window.__seek(time);
        if (!diag?.finite) throw new Error('Non-finite camera/scene at t=' + time);
        return document.getElementById('stage').toDataURL('image/jpeg', 0.92).split(',')[1];
      }, t);
      if (errors.length) throw new Error('Browser error: ' + errors[0]);
      const out = path.join(CWD, 'previews', `still_${t.toFixed(2)}.jpg`);
      await fs.writeFile(out, Buffer.from(b64, 'base64'), {flag: 'wx'});
      console.log('still', out);
    }
    return;
  }

  const metaDuration = await page.evaluate(() => Number(window.webContentStudio?.meta?.duration || 36));
  const DURATION = Number(process.env.DURATION || metaDuration);
  assert.ok(Number.isFinite(DURATION) && DURATION > 0 && DURATION <= metaDuration, 'durasi tidak valid');
  const TOTAL_FRAMES = Math.round(FPS * DURATION);

  assert.ok(TOTAL_FRAMES > 0, 'durasi kurang dari satu frame');
  staging = await fs.mkdtemp(path.join(outputDir, '.render-'));
  const candidate = path.join(staging, 'candidate.mp4');
  assert.ok(!existsSync(OUTPUT_MP4), `Output sudah ada: ${OUTPUT_MP4}`);
  const hash = data => createHash('sha256').update(data).digest('hex');
  const files = [new URL(import.meta.url), 'index.html', 'engine.js', 'src/choreography.js', 'assets/edit_envelopes.json', 'assets/CascadiaCode.ttf'];
  const fingerprint = hash(JSON.stringify([WIDTH, HEIGHT, FPS, TOTAL_FRAMES, STUDIO_URL, await browser.version(),
    process.version, ...files.map(file => hash(readFileSync(file)))]));
  const cache = path.join(CWD, 'work', 'segments-' + fingerprint);
  await fs.mkdir(cache, { recursive: true });
  const list = [];
  console.log({ waitSeconds, startupSeconds: seconds(launch), cache });
  let reused = 0;
  const run = args => {
    const result = spawnSync('ffmpeg', ['-nostdin', '-n', '-v', 'error', '-xerror', ...args], {encoding:'utf8', windowsHide:true});
    assert.equal(result.status, 0, result.stderr || 'FFmpeg gagal');
  };
  for (let start = 0, end; start < TOTAL_FRAMES; start = end) {
    guard(outputDir);
    end = Math.min(start + 6 * FPS, TOTAL_FRAMES);
    // Samakan jeda DTS awal x264 saat concat: segmen terakhir perlu minimal tiga frame untuk dua B-frame.
    if (TOTAL_FRAMES - end > 0 && TOTAL_FRAMES - end < 3) end = TOTAL_FRAMES - 3;
    const name = 'f' + start + '.mp4';
    const part = path.join(cache, name);
    const tmp = path.join(staging, name);
    list.push('file ' + name + '\nduration ' + ((end-start)/FPS).toFixed(9));
    if (existsSync(part) || existsSync(part + '.sha256')) {
      assert(existsSync(part) && read(part + '.sha256') === hash(readFileSync(part)), 'Arsipkan pasangan checkpoint rusak: ' + part);
      reused += end - start;
      console.log('Reuse', start, end);
      continue;
    }
    const tick = performance.now();
    await encode(start, end, tmp);
    guard(outputDir);
    const verify = performance.now();
    validate(tmp, end-start, false);
    const checksum = hash(readFileSync(tmp));
    await fs.copyFile(tmp, part, fs.constants.COPYFILE_EXCL);
    assert.equal(hash(readFileSync(part)), checksum, 'Salinan checkpoint rusak');
    await fs.writeFile(part + '.sha256', checksum, { flag: 'wx' });
    await fs.unlink(tmp);
    console.log({start, end, visualEncodeSeconds:(verify-tick)/1000, verifySeconds:seconds(verify)});
  }
  await browser.close();
  guard(outputDir);
  const mux = performance.now();
  const manifest = path.join(cache, path.basename(staging).slice(1) + '.txt');
  await fs.writeFile(manifest, list.join('\n') + '\n', {flag:'wx'});
  try {
    run(['-f','concat','-safe','1','-i',manifest,'-i',AUDIO_WAV,'-map','0:v:0','-map','1:a:0',
      '-c:v','copy','-t',String(TOTAL_FRAMES/FPS),'-c:a','aac','-b:a','192k','-ar','48000','-ac','2','-movflags','+faststart',candidate]);
  } finally { await fs.unlink(manifest); }
  validate(candidate, TOTAL_FRAMES, true);
  await fs.link(candidate, OUTPUT_MP4);
  console.log({output:OUTPUT_MP4, reused, rendered:TOTAL_FRAMES-reused, muxAndQaSeconds:seconds(mux), totalSeconds:seconds(started)});

  async function encode(start, end, target) {
    encoderExit = null;
    ffErr = '';
    const ffArgs = [
      '-n', '-hide_banner', '-loglevel', 'error', '-filter_threads', '1', '-threads', '1',
      '-f', 'image2pipe', '-framerate', String(FPS), '-vcodec', 'png', '-i', 'pipe:0',
      '-an',
      '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv',
      '-c:v', 'libx264', '-profile:v', 'high', '-threads', '1', '-preset', 'veryfast', '-crf', '17',
      '-x264-params', 'aq-mode=3:aq-strength=1.05:colorprim=bt709:transfer=bt709:colormatrix=bt709',
      '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-r', String(FPS), '-frames:v', String(end-start), '-movflags', '+faststart', target,
    ];

    encoder = spawn('ffmpeg', ffArgs, { windowsHide: true, stdio: ['pipe', 'ignore', 'pipe'] });
    encoder.stderr.on('data', (d) => { ffErr = (ffErr + d.toString()).slice(-8000); });
    encoder.stdin.on('error', () => {});
    const encoderDone = new Promise((resolve) => {
      encoder.on('error', (e) => { encoderExit = -1; resolve({ code: -1, err: e.message }); });
      encoder.on('close', (code) => { encoderExit = code; resolve({ code }); });
    });

    const tStart = performance.now();
    const reportEvery = Math.max(1, Math.floor((end-start) / 10));

    for (let frame = start; frame < end; frame++) {
      if (encoderExit !== null) throw new Error('FFmpeg exited early: ' + ffErr);
      guard(outputDir);
      const time = frame / FPS;
      const b64 = await page.evaluate((t) => {
        const diag = window.__seek(t);
        if (!diag?.finite) throw new Error('Non-finite camera/scene at t=' + t);
        return document.getElementById('stage').toDataURL('image/png').split(',')[1];
      }, time);
      if (errors.length) throw new Error('Browser error: ' + errors[0]);

      const buf = Buffer.from(b64, 'base64');
      if (!encoder.stdin.write(buf)) await Promise.race([once(encoder.stdin, 'drain'), encoderDone]);
      if ((frame + 1) % reportEvery === 0 || frame === end - 1) {
        const elapsed = (performance.now() - tStart) / 1000;
        console.log(`Rendered ${frame + 1}/${TOTAL_FRAMES} (${(((frame + 1) / TOTAL_FRAMES) * 100).toFixed(1)}%) | ${elapsed.toFixed(1)}s | ${((frame + 1 - start) / elapsed).toFixed(1)} render-fps`);
      }
  }

    encoder.stdin.end();
    const res = await encoderDone;
    if (res.code !== 0) throw new Error('FFmpeg failed: ' + (res.err || ffErr));
  }

  function validate(file, count, final) {
    run(['-threads','1','-i',file,'-f','null','-']);
    const probe = spawnSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-show_format', '-of', 'json', file], { encoding: 'utf8', windowsHide: true });
    assert.equal(probe.status, 0, probe.stderr || 'FFprobe gagal');
    const meta = JSON.parse(probe.stdout);
    const v = meta.streams.find((s) => s.codec_type === 'video');
    const a = meta.streams.find((s) => s.codec_type === 'audio');
    assert.equal(v.avg_frame_rate, `${FPS}/1`, 'FPS salah');
    assert.equal(v.width, WIDTH, 'lebar salah');
    assert.equal(v.height, HEIGHT, 'tinggi salah');
    assert.equal(Number(v.nb_read_frames), count, 'jumlah frame salah');
    assert(Math.abs(Number(v.duration) - count / FPS) < 0.001, 'Durasi segmen salah');
    assert(v.codec_name === 'h264' && v.pix_fmt === 'yuv420p' && v.color_space === 'bt709', 'Format video salah');
    assert(!probe.stderr.trim(), probe.stderr);
    if (!final) return;
    assert.ok(a, 'audio stream hilang');
    assert.ok(Math.abs(Number(a.duration) - Number(v.duration)) <= 1 / FPS, 'Durasi audio dan video berbeda lebih dari satu frame');
    assert(a.codec_name === 'aac' && a.channels === 2 && a.sample_rate === '48000', 'Format ekspor tidak sesuai');
  }
}

try {
  await render();
} finally {
  if (encoder && encoderExit === null) { encoder.stdin.destroy(); encoder.kill(); }
  try { if (browser.connected) await browser.close(); } finally {
    if (staging) await fs.rm(staging, {recursive: true, force: true});
  }
}
