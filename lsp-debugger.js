#!/usr/bin/env node

import { startServer } from './server/main.js';

const args = process.argv.slice(2);
const separatorIndex = args.indexOf('--');
if (separatorIndex === -1) {
  console.error('Usage: node lsp-debugger.js -- <lsp-command> [args...]');
  console.error('Example: node lsp-debugger.js -- greycat-lang server --stdio');
  process.exit(1);
}

const lspCommand = args.slice(separatorIndex + 1);
if (lspCommand.length === 0) {
  console.error('Error: No LSP command specified after --');
  process.exit(1);
}

startServer({ lspCommand });
