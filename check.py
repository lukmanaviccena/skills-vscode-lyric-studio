import json
import shutil
import socket
import wave
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parent
assert 'Aditya Putra Bramasta' in (root / 'NOTICE.txt').read_text(encoding='utf8')
for f in ('CascadiaCode.ttf', 'OFL.txt'):
    assert (root / 'templates/assets' / f).stat().st_size > 0
for block in re.findall(r'```bash\n(.*?)```', (root / 'SKILL.md').read_text(encoding='utf8'), re.S):
    subprocess.run(['bash', '-n'], input=block.encode(), check=True)
for script in root.glob('*/*.mjs'):
    subprocess.run(['node', '--check', script], check=True)
subprocess.run(['node', root / 'scripts/lint_choreography.mjs', root / 'templates/choreography.template.js'], check=True, stdout=subprocess.DEVNULL)
with tempfile.TemporaryDirectory() as tmp:
    late = Path(tmp) / 'late.mjs'
    source = (root / 'templates/choreography.template.js').read_text(encoding='utf8')
    late.write_text(source.replace('t1: 34.12', 't1: 35.95'), encoding='utf8')
    lint = subprocess.run(['node', root / 'scripts/lint_choreography.mjs', late], capture_output=True)
    assert lint.returncode and b'TERMINAL FADE' in lint.stdout + lint.stderr
    old = Path(tmp) / 'edit_envelopes.json'
    old.write_text('lama')
    for cmd, reason in [(['node', 'scripts/extract_audio_beats.mjs', '--input', 'missing.wav', '--outdir', tmp], 'Output sudah ada'),
                        ([sys.executable, 'scripts/transcribe_lyrics.py', 'missing.wav', '--json', old], 'Timestamp sudah ada'),
                        (['node', 'scripts/render.mjs'], 'FPS harus')]:
        result = subprocess.run(cmd, cwd=root, env=dict(os.environ, FPS='31'), capture_output=True)
        assert result.returncode and reason.encode() in result.stderr, result.stderr
    assert old.read_text() == 'lama' and not (old.parent / 'edit.wav').exists()
    if '--render' in sys.argv:
        project = Path(tmp) / 'project'
        shutil.copytree(root / 'templates', project)
        (project / 'src').mkdir()
        shutil.copyfile(project / 'choreography.template.js', project / 'src/choreography.js')
        with wave.open(str(project / 'assets/edit.wav'), 'wb') as wav:
            wav.setparams((2, 2, 48000, 0, 'NONE', ''))
            wav.writeframes(bytes(48000 * 4 * 7))
        fixture = Path(tmp) / 'fixture.wav'
        with wave.open(str(fixture), 'wb') as wav:
            wav.setparams((2, 2, 48000, 0, 'NONE', ''))
            wav.writeframes(bytes(96000) + b'\x01\x01' * 2 + bytes(95996))
        for tail in (0, 4):
            folder = Path(tmp) / str(tail)
            subprocess.run(['node', root / 'scripts/extract_audio_beats.mjs', '--input', fixture,
                            '--duration', '1', '--outro', str(tail), '--fade-in', '0', '--fade-out', '0',
                            '--outdir', folder], check=True, stdout=subprocess.DEVNULL)
            data = json.loads((folder / 'edit_envelopes.json').read_text())
            with wave.open(str(folder / 'edit.wav')) as wav:
                assert wav.getnframes() == (1 + tail) * 48000
                pcm = wav.readframes(wav.getnframes())
            assert data['duration'] == 1 + tail and data['totalFrames'] == 120 * (1 + tail)
            if not tail:
                original, reference = pcm, data
            else:
                assert pcm == original + bytes(4 * 48000 * tail)
                for channel in ('kick_120hz', 'vocal_120hz'):
                    assert data[channel] == reference[channel] + [0] * (tail * 120)
        envelope = [0] * 4320
        (project / 'assets/edit_envelopes.json').write_text(json.dumps(dict(fps=120, kick_120hz=envelope, vocal_120hz=envelope)))
        with socket.socket() as sock:
            sock.bind(('127.0.0.1', 0))
            port = str(sock.getsockname()[1])
        env = dict(os.environ, PORT=port, STUDIO_URL=f'http://127.0.0.1:{port}/?capture=1',
                   WIDTH='90', HEIGHT='160', DURATION='7', FPS='2', STILL_TIMES='', AUDIO_WAV='assets/edit.wav')
        server = subprocess.Popen(['node', 'server.mjs'], cwd=project, env=env, stdout=subprocess.PIPE)
        try:
            assert b'STUDIO_READY' in server.stdout.readline()
            def render(name, ok=True):
                result = subprocess.run(['node', root / 'scripts/render.mjs'], cwd=project,
                                        env=dict(env, OUTPUT_MP4=name), capture_output=True, timeout=150)
                assert (result.returncode == 0) == ok, result.stderr
                return result.stdout + result.stderr
            env['DURATION'] = '36'
            assert b'Durasi WAV' in render('wrong.mp4', False)
            assert not (project/'wrong.mp4').exists()
            env['DURATION'] = '7'
            log = render('a.mp4')
            assert b'rendered: 14' in log
            for key in (b'evaluateMs', b'seekMs', b'captureMs', b'pipeMs', b'encoderCloseMs'):
                assert log.count(key + b':') == 2
            def metric(key):
                return float(re.findall(key + rb': ([0-9.]+)', log)[-1])
            assert abs(metric(b'renderFPS') * metric(b'totalSeconds') - 14) < 1e-6
            assert abs(metric(b'visualFPS') * metric(b'visualEncodeSeconds') - 14) < 1e-6
            cached = render('cached.mp4')
            assert b'reused: 14' in cached and b'renderFPS: null' in cached and b'visualFPS: null' in cached
            cache, = (project / 'work').glob('segments-*')
            for f in cache.glob('f11.mp4*'):
                f.unlink()
            assert b'reused: 11' in render('b.mp4')
            assert (project / 'a.mp4').read_bytes() == (project / 'b.mp4').read_bytes()
            (cache / 'f0.mp4').write_bytes(b'partial')
            assert b'checkpoint rusak' in render('c.mp4', False)
            assert not (project / 'c.mp4').exists()
        finally:
            server.terminate()
            server.wait()
print('OK: lisensi, font, shell, JS, koreografi, batas FPS dan proteksi output')
