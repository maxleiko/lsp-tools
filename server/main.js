import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createBridge } from './ws-bridge.js';

const ROOT = new URL('..', import.meta.url).pathname;

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
};

function serveStatic(req, res) {
  let urlPath = req.url.split('?')[0];
  if (urlPath === '/') urlPath = '/index.html';

  const filePath = path.join(ROOT, urlPath);

  // prevent directory traversal
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end();
    return;
  }

  const ext = path.extname(filePath);
  const mime = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mime });
    res.end(data);
  });
}

export async function startServer({ lspCommand }) {
  const PORT = 3000;
  const httpServer = http.createServer(serveStatic);
  httpServer.timeout = 0;
  httpServer.requestTimeout = 0;
  httpServer.headersTimeout = 0;
  httpServer.keepAliveTimeout = 0;
  createBridge(httpServer, lspCommand);
  httpServer.listen(PORT, () => {
    console.log(`LSP Debugger running at http://localhost:${PORT}`);
  });
}
