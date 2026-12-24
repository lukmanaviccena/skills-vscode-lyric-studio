import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4174);

const MIME = new Map([
  ['/index.html', 'text/html; charset=utf-8'],
  ['/engine.js', 'text/javascript; charset=utf-8'],
  ['/src/choreography.js', 'text/javascript; charset=utf-8'],
  ['/assets/edit_envelopes.json', 'application/json'],
  ['/assets/CascadiaCode.ttf', 'font/ttf'],
  ['/assets/edit.wav', 'audio/wav'],
]);

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  const rel = urlPath === '/' ? '/index.html' : urlPath;
  const mime = MIME.get(rel);
  if (!mime) { res.writeHead(404); res.end(); return; }
  const fullPath = path.join(ROOT, rel);
  fs.stat(fullPath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404); res.end('Not Found'); return;
    }
    const range = req.headers.range;
    if (range) {
      const m = /bytes=(\d+)-(\d*)/.exec(range);
      if (m) {
        const start = parseInt(m[1], 10);
        const end = m[2] ? parseInt(m[2], 10) : stat.size - 1;
        if (start > end || end >= stat.size) {
          res.writeHead(416, { 'Content-Range': 'bytes */' + stat.size }); res.end(); return;
        }
        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': end - start + 1,
          'Content-Type': mime,
        });
        fs.createReadStream(fullPath, { start, end }).pipe(res);
        return;
      }
    }
    res.writeHead(200, {
      'Content-Length': stat.size,
      'Content-Type': mime,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-cache',
    });
    fs.createReadStream(fullPath).pipe(res);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`VSCODE_TYPOGRAPHY_STUDIO_READY http://127.0.0.1:${PORT}/`);
});
