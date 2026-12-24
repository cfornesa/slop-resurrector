import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/game.css', ['game.css', 'text/css; charset=utf-8']],
  ['/game.js', ['game.js', 'text/javascript; charset=utf-8']],
  ['/quests.json', ['quests.json', 'application/json; charset=utf-8']]
]);

createServer(async (request, response) => {
  const path = request.url?.split('?')[0];
  const file = files.get(path);
  if (request.method !== 'GET' || !file) {
    response.writeHead(404).end('Page not found.');
    return;
  }
  try {
    const body = await readFile(new URL(file[0], import.meta.url));
    response.writeHead(200, { 'Content-Type': file[1] }).end(body);
  } catch {
    response.writeHead(500).end('The file could not be read.');
  }
}).listen(4173, '127.0.0.1', () => {
  console.log('Game available at http://127.0.0.1:4173');
});
