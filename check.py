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
    old = Path(tmp) / 'edit_envelopes.json'
    old.write_text('lama')
    for cmd, reason in [(['node', 'scripts/extract_audio_beats.mjs', '--input', 'missing.wav', '--outdir', tmp], 'Output sudah ada'),
                        ([sys.executable, 'scripts/transcribe_lyrics.py', 'missing.wav', '--json', old], 'Timestamp sudah ada'),
                        (['node', 'scripts/render.mjs'], 'FPS harus')]:
        result = subprocess.run(cmd, cwd=root, env=dict(os.environ, FPS='31'), capture_output=True)
        assert result.returncode and reason.encode() in result.stderr, result.stderr
    assert old.read_text() == 'lama' and not (old.parent / 'edit.wav').exists()
print('OK: lisensi, font, shell, JS, koreografi, batas FPS dan proteksi output')
