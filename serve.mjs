import { createServer } from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('.', import.meta.url));
const host = '127.0.0.1';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

// Only serve web files and named exports. A directory listing could expose drafts.
function allowed(folder, file) {
  if (/^[\w-]+\.(html|css|js)$/.test(file)) return true;
  return folder === 'docs' && (
    /^data\/(collections|gridin-[\w-]+)\.json$/.test(file) ||
    /^images\/gridin-[\w-]+\.(jpg|jpeg|png|webp)$/.test(file)
  );
}

function start(folder, port, prefix) {
  const address = host + ':' + port;
  const server = createServer(async (request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    if (request.headers.host !== address) return response.writeHead(403).end();
    if (!['GET', 'HEAD'].includes(request.method)) {
      return response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    }

    const path = request.url.split('?')[0];
    if (prefix !== '/' && (path === '/' || path === prefix.slice(0, -1))) {
      return response.writeHead(302, { Location: prefix }).end();
    }
    const file = path.slice(prefix.length) || 'index.html';
    if (!path.startsWith(prefix) || !allowed(folder, file)) {
      return response.writeHead(404).end();
    }

    try {
      // A link inside the project must not serve a file from another folder.
      const target = join(project, folder, file);
      if (await realpath(target) !== target) return response.writeHead(404).end();
      const content = await readFile(target);
      response.writeHead(200, { 'Content-Type': types[extname(file)] }).end(content);
    } catch (error) {
      response.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
    }
  });
  server.on('error', error => {
    console.error('Cannot start GridIn on ' + address + ' (' + error.code + ').');
    process.exit(1);
  });
  // Binding to loopback keeps the editor off the local network.
  server.listen(port, host, () => console.log(folder + '  http://' + address + prefix));
}

start('editor', 4310, '/');
start('docs', 4311, '/GridIn/');
console.log('Keep this window open. Press Ctrl+C to stop both servers.');
