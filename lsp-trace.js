#!/usr/bin/env node

import { spawn } from 'node:child_process';
import { createWriteStream } from 'node:fs';

const separatorIndex = process.argv.indexOf('--');
if (separatorIndex === -1) {
  console.error('Usage: node lsp-trace.js [--log <file>] -- <lsp-command> [args...]');
  console.error('Example: node lsp-trace.js -- greycat-lang server --stdio');
  process.exit(1);
}

const args = process.argv.slice(2, separatorIndex);
const lspCommand = process.argv.slice(separatorIndex + 1);
if (lspCommand.length === 0) {
  console.error('Error: No LSP command specified after --');
  process.exit(1);
}

// parse --log option
let logFile = 'lsp-trace.log';
const logIdx = args.indexOf('--log');
if (logIdx !== -1 && args[logIdx + 1]) {
  logFile = args[logIdx + 1];
}

const log = createWriteStream(logFile, { flags: 'a' });
const [cmd, ...cmdArgs] = lspCommand;

log.write(`\n${'='.repeat(80)}\n`);
log.write(`[${new Date().toISOString()}] lsp-trace started: ${lspCommand.join(' ')}\n`);
log.write(`${'='.repeat(80)}\n\n`);

const child = spawn(cmd, cmdArgs, { stdio: ['pipe', 'pipe', 'pipe'] });

// forward child stderr to our stderr and log
child.stderr.on('data', (chunk) => {
  process.stderr.write(chunk);
  log.write(`[stderr] ${chunk.toString()}`);
});

child.on('close', (code) => {
  log.write(`\n[${new Date().toISOString()}] LSP server exited (code: ${code})\n`);
  log.end();
  process.exit(code ?? 0);
});

// Editor -> lsp-dump -> LSP server
pipeAndLog(process.stdin, child.stdin, 'client');

// LSP server -> lsp-dump -> Editor
pipeAndLog(child.stdout, process.stdout, 'server');

/**
 * Pipe LSP messages from `input` to `output`, parsing the JSON-RPC framing
 * and logging each message.
 */
function pipeAndLog(input, output, label) {
  let buffer = Buffer.alloc(0);

  input.on('data', (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);

    while (true) {
      const headerEnd = buffer.indexOf('\r\n\r\n');
      if (headerEnd === -1) break;

      const headerStr = buffer.subarray(0, headerEnd).toString('utf-8');
      const match = headerStr.match(/Content-Length:\s*(\d+)/i);
      if (!match) {
        // forward raw and skip
        output.write(buffer.subarray(0, headerEnd + 4));
        buffer = buffer.subarray(headerEnd + 4);
        continue;
      }

      const contentLength = parseInt(match[1], 10);
      const messageStart = headerEnd + 4;
      const messageEnd = messageStart + contentLength;

      if (buffer.length < messageEnd) break; // wait for more data

      // extract full raw frame (headers + body) and forward as-is
      const rawFrame = buffer.subarray(0, messageEnd);
      output.write(rawFrame);

      // log the parsed JSON
      const body = buffer.subarray(messageStart, messageEnd).toString('utf-8');
      try {
        const parsed = JSON.parse(body);
        const method = parsed.method ?? '(response)';
        const id = parsed.id !== undefined ? ` #${parsed.id}` : '';
        const arrow = label === 'client' ? '>>>' : '<<<';
        log.write(`[${new Date().toISOString()}] ${arrow} ${label} ${method}${id}\n`);
        log.write(JSON.stringify(parsed, null, 2) + '\n\n');
      } catch {
        log.write(`[${new Date().toISOString()}] ${label} (unparseable): ${body}\n\n`);
      }

      buffer = buffer.subarray(messageEnd);
    }
  });

  input.on('end', () => {
    // forward any remaining bytes
    if (buffer.length > 0) {
      output.write(buffer);
    }
  });
}
