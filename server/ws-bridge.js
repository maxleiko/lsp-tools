import { WebSocketServer } from 'ws';
import { spawn } from 'node:child_process';
import { LspTransport } from './lsp-transport.js';

export function createBridge(server, lspCommand) {
  const wss = new WebSocketServer({ server, path: '/ws' });
  let transport = null;
  let clients = new Set();

  function broadcast(type, data) {
    const msg = JSON.stringify({ type, data });
    for (const ws of clients) {
      if (ws.readyState === ws.OPEN) {
        ws.send(msg);
      }
    }
  }

  function spawnLsp() {
    if (transport) {
      transport.kill();
      transport = null;
    }

    const [cmd, ...args] = lspCommand;
    const child = spawn(cmd, args, {
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    transport = new LspTransport(child);

    transport.onMessage = (message) => {
      broadcast('lsp-message', message);
    };

    transport.onError = (error) => {
      broadcast('lsp-stderr', error);
    };

    transport.onClose = (code) => {
      broadcast('lsp-closed', { code });
      transport = null;
    };

    broadcast('lsp-started', { command: lspCommand.join(' ') });
  }

  // spawn immediately
  spawnLsp();

  wss.on('connection', (ws) => {
    clients.add(ws);

    ws.send(JSON.stringify({
      type: 'status',
      data: {
        connected: transport !== null,
        command: lspCommand.join(' '),
      },
    }));

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString());

        if (msg.type === 'lsp-send') {
          if (!transport) {
            ws.send(JSON.stringify({ type: 'error', data: 'LSP server not running' }));
            return;
          }
          transport.send(msg.data);
          broadcast('lsp-sent', msg.data);
        } else if (msg.type === 'restart') {
          spawnLsp();
        }
      } catch {
        ws.send(JSON.stringify({ type: 'error', data: 'Invalid message format' }));
      }
    });

    ws.on('close', () => {
      clients.delete(ws);
    });
  });

  return wss;
}
