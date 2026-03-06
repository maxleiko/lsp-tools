/**
 * LSP 3.17 message catalog.
 * Each entry: { method, type: 'request'|'notification', direction: 'client-to-server'|'server-to-client'|'both', category, params }
 * params is a default/example JSON object for that method.
 */
export const LSP_MESSAGES = [
  // ── General ──
  {
    method: 'initialize',
    type: 'request',
    direction: 'client-to-server',
    category: 'General',
    params: {
      processId: null,
      capabilities: {},
      rootUri: 'file:///home/user/project',
      workspaceFolders: [
        { uri: 'file:///home/user/project', name: 'project' },
      ],
    },
  },
  {
    method: 'initialized',
    type: 'notification',
    direction: 'client-to-server',
    category: 'General',
    params: {},
  },
  {
    method: 'shutdown',
    type: 'request',
    direction: 'client-to-server',
    category: 'General',
    params: null,
  },
  {
    method: 'exit',
    type: 'notification',
    direction: 'client-to-server',
    category: 'General',
    params: null,
  },
  {
    method: '$/cancelRequest',
    type: 'notification',
    direction: 'both',
    category: 'General',
    params: { id: 1 },
  },
  {
    method: '$/progress',
    type: 'notification',
    direction: 'both',
    category: 'General',
    params: { token: '', value: {} },
  },

  // ── Window ──
  {
    method: 'window/showMessageRequest',
    type: 'request',
    direction: 'server-to-client',
    category: 'Window',
    params: { type: 1, message: '', actions: [] },
  },
  {
    method: 'window/logMessage',
    type: 'notification',
    direction: 'server-to-client',
    category: 'Window',
    params: { type: 1, message: '' },
  },
  {
    method: 'window/workDoneProgress/create',
    type: 'request',
    direction: 'server-to-client',
    category: 'Window',
    params: { token: '' },
  },

  // ── TextDocument Synchronization ──
  {
    method: 'textDocument/didOpen',
    type: 'notification',
    direction: 'client-to-server',
    category: 'TextDocument Sync',
    params: {
      textDocument: {
        uri: 'file:///path/to/file',
        languageId: 'plaintext',
        version: 1,
        text: '',
      },
    },
  },
  {
    method: 'textDocument/didChange',
    type: 'notification',
    direction: 'client-to-server',
    category: 'TextDocument Sync',
    params: {
      textDocument: { uri: 'file:///path/to/file', version: 2 },
      contentChanges: [{ text: '' }],
    },
  },
  {
    method: 'textDocument/willSave',
    type: 'notification',
    direction: 'client-to-server',
    category: 'TextDocument Sync',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      reason: 1,
    },
  },
  {
    method: 'textDocument/willSaveWaitUntil',
    type: 'request',
    direction: 'client-to-server',
    category: 'TextDocument Sync',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      reason: 1,
    },
  },
  {
    method: 'textDocument/didSave',
    type: 'notification',
    direction: 'client-to-server',
    category: 'TextDocument Sync',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
    },
  },
  {
    method: 'textDocument/didClose',
    type: 'notification',
    direction: 'client-to-server',
    category: 'TextDocument Sync',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
    },
  },

  // ── Language Features ──
  {
    method: 'textDocument/completion',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      position: { line: 0, character: 0 },
    },
  },
  {
    method: 'completionItem/resolve',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: { label: '' },
  },
  {
    method: 'textDocument/hover',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      position: { line: 0, character: 0 },
    },
  },
  {
    method: 'textDocument/signatureHelp',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      position: { line: 0, character: 0 },
    },
  },
  {
    method: 'textDocument/declaration',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      position: { line: 0, character: 0 },
    },
  },
  {
    method: 'textDocument/definition',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      position: { line: 0, character: 0 },
    },
  },
  {
    method: 'textDocument/typeDefinition',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      position: { line: 0, character: 0 },
    },
  },
  {
    method: 'textDocument/implementation',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      position: { line: 0, character: 0 },
    },
  },
  {
    method: 'textDocument/references',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      position: { line: 0, character: 0 },
      context: { includeDeclaration: true },
    },
  },
  {
    method: 'textDocument/documentHighlight',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      position: { line: 0, character: 0 },
    },
  },
  {
    method: 'textDocument/documentSymbol',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
    },
  },
  {
    method: 'textDocument/codeAction',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      range: {
        start: { line: 0, character: 0 },
        end: { line: 0, character: 0 },
      },
      context: { diagnostics: [] },
    },
  },
  {
    method: 'codeAction/resolve',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: { title: '', kind: '' },
  },
  {
    method: 'textDocument/codeLens',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
    },
  },
  {
    method: 'codeLens/resolve',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      range: {
        start: { line: 0, character: 0 },
        end: { line: 0, character: 0 },
      },
    },
  },
  {
    method: 'textDocument/documentLink',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
    },
  },
  {
    method: 'documentLink/resolve',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      range: {
        start: { line: 0, character: 0 },
        end: { line: 0, character: 0 },
      },
    },
  },
  {
    method: 'textDocument/documentColor',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
    },
  },
  {
    method: 'textDocument/colorPresentation',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      color: { red: 0, green: 0, blue: 0, alpha: 1 },
      range: {
        start: { line: 0, character: 0 },
        end: { line: 0, character: 0 },
      },
    },
  },
  {
    method: 'textDocument/formatting',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      options: { tabSize: 2, insertSpaces: true },
    },
  },
  {
    method: 'textDocument/rangeFormatting',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      range: {
        start: { line: 0, character: 0 },
        end: { line: 0, character: 0 },
      },
      options: { tabSize: 2, insertSpaces: true },
    },
  },
  {
    method: 'textDocument/onTypeFormatting',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      position: { line: 0, character: 0 },
      ch: '}',
      options: { tabSize: 2, insertSpaces: true },
    },
  },
  {
    method: 'textDocument/rename',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      position: { line: 0, character: 0 },
      newName: 'newName',
    },
  },
  {
    method: 'textDocument/prepareRename',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      position: { line: 0, character: 0 },
    },
  },
  {
    method: 'textDocument/foldingRange',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
    },
  },
  {
    method: 'textDocument/selectionRange',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      positions: [{ line: 0, character: 0 }],
    },
  },
  {
    method: 'textDocument/linkedEditingRange',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      position: { line: 0, character: 0 },
    },
  },
  {
    method: 'textDocument/semanticTokens/full',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
    },
  },
  {
    method: 'textDocument/semanticTokens/full/delta',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      previousResultId: '',
    },
  },
  {
    method: 'textDocument/semanticTokens/range',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      range: {
        start: { line: 0, character: 0 },
        end: { line: 0, character: 0 },
      },
    },
  },
  {
    method: 'textDocument/inlayHint',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      range: {
        start: { line: 0, character: 0 },
        end: { line: 0, character: 0 },
      },
    },
  },
  {
    method: 'inlayHint/resolve',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      position: { line: 0, character: 0 },
      label: '',
    },
  },
  {
    method: 'textDocument/diagnostic',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
    },
  },
  {
    method: 'textDocument/inlineCompletion',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      position: { line: 0, character: 0 },
      context: { triggerKind: 1 },
    },
  },
  {
    method: 'textDocument/inlineValue',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      range: {
        start: { line: 0, character: 0 },
        end: { line: 0, character: 0 },
      },
      context: { stoppedLocation: { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } } },
    },
  },
  {
    method: 'textDocument/moniker',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      position: { line: 0, character: 0 },
    },
  },
  {
    method: 'textDocument/prepareCallHierarchy',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      position: { line: 0, character: 0 },
    },
  },
  {
    method: 'callHierarchy/incomingCalls',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      item: {
        name: '',
        kind: 12,
        uri: 'file:///path/to/file',
        range: { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } },
        selectionRange: { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } },
      },
    },
  },
  {
    method: 'callHierarchy/outgoingCalls',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      item: {
        name: '',
        kind: 12,
        uri: 'file:///path/to/file',
        range: { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } },
        selectionRange: { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } },
      },
    },
  },
  {
    method: 'textDocument/prepareTypeHierarchy',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      textDocument: { uri: 'file:///path/to/file' },
      position: { line: 0, character: 0 },
    },
  },
  {
    method: 'typeHierarchy/supertypes',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      item: {
        name: '',
        kind: 5,
        uri: 'file:///path/to/file',
        range: { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } },
        selectionRange: { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } },
      },
    },
  },
  {
    method: 'typeHierarchy/subtypes',
    type: 'request',
    direction: 'client-to-server',
    category: 'Language Features',
    params: {
      item: {
        name: '',
        kind: 5,
        uri: 'file:///path/to/file',
        range: { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } },
        selectionRange: { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } },
      },
    },
  },

  // ── Workspace ──
  {
    method: 'workspace/symbol',
    type: 'request',
    direction: 'client-to-server',
    category: 'Workspace',
    params: { query: '' },
  },
  {
    method: 'workspace/executeCommand',
    type: 'request',
    direction: 'client-to-server',
    category: 'Workspace',
    params: { command: '', arguments: [] },
  },
  {
    method: 'workspace/willCreateFiles',
    type: 'request',
    direction: 'client-to-server',
    category: 'Workspace',
    params: { files: [{ uri: 'file:///path/to/file' }] },
  },
  {
    method: 'workspace/didCreateFiles',
    type: 'notification',
    direction: 'client-to-server',
    category: 'Workspace',
    params: { files: [{ uri: 'file:///path/to/file' }] },
  },
  {
    method: 'workspace/willRenameFiles',
    type: 'request',
    direction: 'client-to-server',
    category: 'Workspace',
    params: {
      files: [{ oldUri: 'file:///old', newUri: 'file:///new' }],
    },
  },
  {
    method: 'workspace/didRenameFiles',
    type: 'notification',
    direction: 'client-to-server',
    category: 'Workspace',
    params: {
      files: [{ oldUri: 'file:///old', newUri: 'file:///new' }],
    },
  },
  {
    method: 'workspace/willDeleteFiles',
    type: 'request',
    direction: 'client-to-server',
    category: 'Workspace',
    params: { files: [{ uri: 'file:///path/to/file' }] },
  },
  {
    method: 'workspace/didDeleteFiles',
    type: 'notification',
    direction: 'client-to-server',
    category: 'Workspace',
    params: { files: [{ uri: 'file:///path/to/file' }] },
  },
  {
    method: 'workspace/didChangeConfiguration',
    type: 'notification',
    direction: 'client-to-server',
    category: 'Workspace',
    params: { settings: {} },
  },
  {
    method: 'workspace/didChangeWatchedFiles',
    type: 'notification',
    direction: 'client-to-server',
    category: 'Workspace',
    params: {
      changes: [{ uri: 'file:///path/to/file', type: 1 }],
    },
  },
  {
    method: 'workspace/didChangeWorkspaceFolders',
    type: 'notification',
    direction: 'client-to-server',
    category: 'Workspace',
    params: {
      event: { added: [], removed: [] },
    },
  },
  {
    method: 'workspace/configuration',
    type: 'request',
    direction: 'server-to-client',
    category: 'Workspace',
    params: {
      items: [{ section: '' }],
    },
  },
  {
    method: 'workspace/workspaceFolders',
    type: 'request',
    direction: 'server-to-client',
    category: 'Workspace',
    params: null,
  },
  {
    method: 'workspace/applyEdit',
    type: 'request',
    direction: 'server-to-client',
    category: 'Workspace',
    params: {
      label: '',
      edit: { changes: {} },
    },
  },
  {
    method: 'workspace/diagnostic',
    type: 'request',
    direction: 'client-to-server',
    category: 'Workspace',
    params: {},
  },

  // ── Custom / Raw ──
  {
    method: '',
    type: 'request',
    direction: 'client-to-server',
    category: 'Custom',
    params: {},
  },
];

export function getCategories() {
  const cats = new Map();
  for (const msg of LSP_MESSAGES) {
    if (!cats.has(msg.category)) {
      cats.set(msg.category, []);
    }
    cats.get(msg.category).push(msg);
  }
  return cats;
}
