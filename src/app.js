import { LSP_MESSAGES, getCategories } from './lsp-messages.js';

let ws;
let nextId = 1;
const pendingRequests = new Map();

// ── Message History (localStorage, keyed by LSP command) ──
let lspCommandName = '';
const HISTORY_KEY_PREFIX = 'lsp-debugger-history:';

function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY_PREFIX + lspCommandName)) || [];
  } catch {
    return [];
  }
}

function saveToHistory(message) {
  const history = getHistory();
  // avoid exact duplicates at the top
  if (history.length > 0 && JSON.stringify(history[0]) === JSON.stringify(message)) return;
  history.unshift(message);
  // keep last 100
  if (history.length > 100) history.length = 100;
  localStorage.setItem(HISTORY_KEY_PREFIX + lspCommandName, JSON.stringify(history));
  renderHistory();
}

function deleteHistoryEntry(index) {
  const history = getHistory();
  history.splice(index, 1);
  localStorage.setItem(HISTORY_KEY_PREFIX + lspCommandName, JSON.stringify(history));
  renderHistory();
}

function clearHistory() {
  localStorage.removeItem(HISTORY_KEY_PREFIX + lspCommandName);
  renderHistory();
}

function renderHistory() {
  const container = document.getElementById('history-list');
  container.innerHTML = '';
  const history = getHistory();
  if (history.length === 0) {
    container.innerHTML = '<li class="history-empty">No history yet</li>';
    return;
  }
  for (let i = 0; i < history.length; i++) {
    const msg = history[i];
    const li = document.createElement('li');
    const typeLabel = msg.type === 'request' ? 'REQ' : 'NOT';
    li.innerHTML = `<span class="msg-type ${msg.type}">${typeLabel}</span>
      <span class="history-method">${msg.method}</span>
      <button class="history-delete" title="Remove">&times;</button>`;
    li.querySelector('.history-method').addEventListener('click', () => {
      loadHistoryEntry(msg);
    });
    li.querySelector('.history-delete').addEventListener('click', (e) => {
      e.stopPropagation();
      deleteHistoryEntry(i);
    });
    container.appendChild(li);
  }
}

async function replayHistory() {
  const history = getHistory();
  if (history.length === 0) return;

  const btn = document.getElementById('replay-history-btn');
  btn.disabled = true;
  btn.textContent = 'Replaying...';

  // replay from oldest to newest (history is stored newest-first)
  for (let i = history.length - 1; i >= 0; i--) {
    const entry = history[i];
    const { method, type, params } = entry;

    const message = { jsonrpc: '2.0', method };
    if (params != null) message.params = params;
    if (type === 'request') {
      message.id = nextId++;
      pendingRequests.set(message.id, method);
    }

    ws.send(JSON.stringify({ type: 'lsp-send', data: message }));

    // wait a bit between messages so responses come back in order
    if (i > 0) await new Promise((r) => setTimeout(r, 100));
  }

  btn.disabled = false;
  btn.textContent = 'Replay';
}

function loadHistoryEntry(entry) {
  document.getElementById('editor-title').textContent = entry.method || 'Custom';
  document.getElementById('method-input').value = entry.method;
  document.getElementById('type-select').value = entry.type;
  const params = entry.params != null ? JSON.stringify(entry.params, null, 2) : '';
  document.getElementById('params-editor').value = params;
}

// ── Log filtering ──
const logFilters = { sent: true, received: true, other: true, text: '' };

function applyFilters() {
  for (const entry of document.querySelectorAll('.log-entry')) {
    const dir = entry.dataset.direction;
    const dirVisible =
      (dir === 'sent' && logFilters.sent) ||
      (dir === 'received' && logFilters.received) ||
      (!['sent', 'received'].includes(dir) && logFilters.other);
    const textVisible =
      !logFilters.text || entry.textContent.toLowerCase().includes(logFilters.text.toLowerCase());
    entry.style.display = dirVisible && textVisible ? '' : 'none';
  }
}

// ── Method autocomplete ──
const allMethods = LSP_MESSAGES.filter((m) => m.method).map((m) => m.method);

function setupAutocomplete() {
  const input = document.getElementById('method-input');
  const list = document.getElementById('method-suggestions');
  let selectedIdx = -1;

  function showSuggestions(filter) {
    const matches = filter
      ? allMethods.filter((m) => m.toLowerCase().includes(filter.toLowerCase()))
      : allMethods;
    if (matches.length === 0 || (matches.length === 1 && matches[0] === filter)) {
      list.hidden = true;
      return;
    }
    list.innerHTML = '';
    selectedIdx = -1;
    for (const method of matches.slice(0, 15)) {
      const li = document.createElement('li');
      li.textContent = method;
      li.addEventListener('mousedown', (e) => {
        e.preventDefault();
        input.value = method;
        list.hidden = true;
        // also select the message to populate params
        const msg = LSP_MESSAGES.find((m) => m.method === method);
        if (msg) selectMessage(msg);
      });
      list.appendChild(li);
    }
    list.hidden = false;
  }

  input.addEventListener('input', () => showSuggestions(input.value));
  input.addEventListener('focus', () => showSuggestions(input.value));
  input.addEventListener('blur', () => setTimeout(() => (list.hidden = true), 150));

  input.addEventListener('keydown', (e) => {
    if (list.hidden) return;
    const items = list.querySelectorAll('li');
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIdx = Math.min(selectedIdx + 1, items.length - 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIdx = Math.max(selectedIdx - 1, 0);
    } else if (e.key === 'Enter' && selectedIdx >= 0) {
      e.preventDefault();
      items[selectedIdx].dispatchEvent(new MouseEvent('mousedown'));
      return;
    } else if (e.key === 'Escape') {
      list.hidden = true;
      return;
    }
    items.forEach((li, i) => li.classList.toggle('selected', i === selectedIdx));
  });
}

// ── WebSocket ──
function connect() {
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  ws = new WebSocket(`${protocol}//${location.host}/ws`);

  ws.onopen = () => updateStatus('connected');
  ws.onclose = () => {
    updateStatus('disconnected');
    setTimeout(connect, 2000);
  };
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    handleServerMessage(msg);
  };
}

function updateStatus(state) {
  const el = document.getElementById('status');
  el.textContent = state;
  el.className = `status-${state}`;
}

function handleServerMessage(msg) {
  switch (msg.type) {
    case 'lsp-sent':
      addLog('sent', msg.data);
      break;
    case 'lsp-message':
      addLog('received', msg.data);
      showLatest(msg.data);
      // match response to pending request
      if (msg.data.id !== undefined && pendingRequests.has(msg.data.id)) {
        pendingRequests.delete(msg.data.id);
      }
      break;
    case 'lsp-stderr':
      addLog('stderr', msg.data);
      break;
    case 'lsp-started':
      addLog('info', `LSP started: ${msg.data.command}`);
      break;
    case 'lsp-closed':
      addLog('info', `LSP closed (code: ${msg.data.code})`);
      break;
    case 'status':
      document.getElementById('lsp-command').textContent = msg.data.command;
      lspCommandName = msg.data.command;
      restoreLog();
      renderHistory();
      break;
    case 'error':
      addLog('error', msg.data);
      break;
  }
}

// ── Message Log (persisted to localStorage) ──
const LOG_KEY_PREFIX = 'lsp-debugger-log:';
const MAX_LOG_ENTRIES = 500;

function getStoredLog() {
  try {
    return JSON.parse(localStorage.getItem(LOG_KEY_PREFIX + lspCommandName)) || [];
  } catch {
    return [];
  }
}

function persistLog(entries) {
  localStorage.setItem(LOG_KEY_PREFIX + lspCommandName, JSON.stringify(entries));
}

function addLog(direction, data, { persist = true, time = null } = {}) {
  const timestamp = time || new Date().toISOString().split('T')[1].slice(0, -1);

  if (persist && lspCommandName) {
    const stored = getStoredLog();
    stored.push({ direction, data, time: timestamp });
    if (stored.length > MAX_LOG_ENTRIES) stored.splice(0, stored.length - MAX_LOG_ENTRIES);
    persistLog(stored);
  }

  renderLogEntry(direction, data, timestamp);
}

function renderLogEntry(direction, data, time) {
  const log = document.getElementById('log');
  const entry = document.createElement('div');
  entry.className = `log-entry log-${direction}`;
  entry.dataset.direction = direction;

  const header = document.createElement('div');
  header.className = 'log-header';

  const arrow = direction === 'sent' ? '\u2192' : direction === 'received' ? '\u2190' : '\u2022';
  const method = typeof data === 'object' && data?.method ? ` ${data.method}` : '';
  const id = typeof data === 'object' && data?.id !== undefined ? ` #${data.id}` : '';

  header.innerHTML = `<span class="log-direction">${arrow}</span>
    <span class="log-time">${time}</span>
    <span class="log-method">${method}${id}</span>`;

  const body = document.createElement('pre');
  body.className = 'log-body';
  body.textContent = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
  body.hidden = true;

  header.addEventListener('click', () => {
    body.hidden = !body.hidden;
    entry.classList.toggle('expanded');
  });

  entry.append(header, body);
  log.prepend(entry);
  applyFilters();
}

function restoreLog() {
  const stored = getStoredLog();
  // render oldest first so prepend order ends up correct
  for (let i = 0; i < stored.length; i++) {
    const { direction, data, time } = stored[i];
    renderLogEntry(direction, data, time);
  }
}

// ── Latest response panel (JSON tree viewer) ──
function showLatest(data) {
  const panel = document.getElementById('latest-panel');
  const body = document.getElementById('latest-body');
  body.innerHTML = '';
  body.appendChild(buildJsonTree(data, 0, 3));
  panel.hidden = false;
}

function buildJsonTree(value, depth = 0, expandDepth = 0) {
  const expanded = depth < expandDepth;
  if (value === null) return textSpan('null', 'json-null');
  if (typeof value === 'boolean') return textSpan(String(value), 'json-bool');
  if (typeof value === 'number') return textSpan(String(value), 'json-number');
  if (typeof value === 'string') return textSpan(JSON.stringify(value), 'json-string');

  const isArray = Array.isArray(value);
  const entries = isArray ? value.map((v, i) => [i, v]) : Object.entries(value);
  const open = isArray ? '[' : '{';
  const close = isArray ? ']' : '}';

  if (entries.length === 0) {
    return textSpan(open + close, 'json-brace');
  }

  const container = document.createElement('span');
  container.className = 'json-node';

  const toggle = document.createElement('span');
  toggle.className = 'json-toggle';
  toggle.textContent = expanded ? '▼' : '▶';

  const braceOpen = textSpan(open, 'json-brace');
  const preview = document.createElement('span');
  preview.className = 'json-preview';
  preview.textContent = isArray ? `${entries.length} items` : Object.keys(value).slice(0, 3).join(', ') + (Object.keys(value).length > 3 ? ', …' : '');

  const braceClose = textSpan(close, 'json-brace');
  const content = document.createElement('div');
  content.className = 'json-children';

  for (let i = 0; i < entries.length; i++) {
    const [key, val] = entries[i];
    const row = document.createElement('div');
    row.className = 'json-row';
    if (!isArray) {
      row.appendChild(textSpan(JSON.stringify(key), 'json-key'));
      row.appendChild(textSpan(': ', 'json-colon'));
    }
    row.appendChild(buildJsonTree(val, depth + 1, expandDepth));
    if (i < entries.length - 1) {
      row.appendChild(textSpan(',', 'json-comma'));
    }
    content.appendChild(row);
  }

  if (expanded) {
    preview.hidden = true;
    content.hidden = false;
  } else {
    preview.hidden = false;
    content.hidden = true;
  }

  toggle.addEventListener('click', () => {
    const isOpen = !content.hidden;
    content.hidden = isOpen;
    preview.hidden = !isOpen;
    toggle.textContent = isOpen ? '▶' : '▼';
  });

  container.appendChild(toggle);
  container.appendChild(braceOpen);
  container.appendChild(preview);
  container.appendChild(content);
  container.appendChild(braceClose);
  return container;
}

function textSpan(text, cls) {
  const s = document.createElement('span');
  s.className = cls;
  s.textContent = text;
  return s;
}

// ── Sidebar ──
function buildSidebar() {
  const sidebar = document.getElementById('sidebar');
  const categories = getCategories();

  for (const [category, messages] of categories) {
    const section = document.createElement('div');
    section.className = 'sidebar-section';

    const title = document.createElement('h3');
    title.textContent = category;
    title.addEventListener('click', () => section.classList.toggle('collapsed'));
    section.appendChild(title);

    const list = document.createElement('ul');
    for (const msg of messages) {
      const li = document.createElement('li');
      const label = msg.method || '(custom)';
      li.innerHTML = `<span class="msg-type ${msg.type}">${msg.type === 'request' ? 'REQ' : 'NOT'}</span> ${label}`;
      li.addEventListener('click', () => selectMessage(msg));
      list.appendChild(li);
    }
    section.appendChild(list);
    sidebar.appendChild(section);
  }
}

// ── Editor ──
let currentMessage = null;

function selectMessage(msg) {
  currentMessage = msg;
  document.getElementById('editor-title').textContent = msg.method || 'Custom';
  document.getElementById('method-input').value = msg.method;
  document.getElementById('type-select').value = msg.type;

  const params = msg.params != null ? JSON.stringify(msg.params, null, 2) : '';
  document.getElementById('params-editor').value = params;

  // highlight active
  document.querySelectorAll('#sidebar li').forEach((li) => li.classList.remove('active'));
  event?.target?.closest('li')?.classList.add('active');
}

/**
 * Detect if the params textarea contains a full JSON-RPC message
 * (has jsonrpc + method). If so, extract method/type/params and
 * update the editor fields accordingly.
 */
function tryExtractJsonRpc(textarea) {
  const text = textarea.value.trim();
  if (!text) return;
  try {
    const obj = JSON.parse(text);
    if (obj && typeof obj === 'object' && obj.method) {
      // it's a full JSON-RPC message — extract parts
      document.getElementById('method-input').value = obj.method;
      document.getElementById('editor-title').textContent = obj.method;
      // if it has an id, it's a request; otherwise notification
      const type = obj.id !== undefined ? 'request' : 'notification';
      document.getElementById('type-select').value = type;
      // keep only params
      if (obj.params !== undefined) {
        textarea.value = JSON.stringify(obj.params, null, 2);
      } else {
        textarea.value = '';
      }
    }
  } catch {
    // not valid JSON (yet), ignore
  }
}

function sendMessage() {
  const method = document.getElementById('method-input').value.trim();
  if (!method) return;

  const type = document.getElementById('type-select').value;
  const paramsText = document.getElementById('params-editor').value.trim();

  let params;
  try {
    params = paramsText ? JSON.parse(paramsText) : undefined;
  } catch (e) {
    addLog('error', `Invalid JSON: ${e.message}`);
    return;
  }

  const message = { jsonrpc: '2.0', method };
  if (params !== undefined) {
    message.params = params;
  }

  if (type === 'request') {
    message.id = nextId++;
    pendingRequests.set(message.id, method);
  }

  // save to history (without the runtime id)
  saveToHistory({ method, type, params: params ?? null });

  ws.send(JSON.stringify({ type: 'lsp-send', data: message }));
}

function restartLsp() {
  ws.send(JSON.stringify({ type: 'restart' }));
}

function clearLog() {
  document.getElementById('log').innerHTML = '';
  if (lspCommandName) {
    localStorage.removeItem(LOG_KEY_PREFIX + lspCommandName);
  }
}

// ── Resizable panels ──
function setupResize() {
  const main = document.querySelector('main');

  function makeDraggable(handleId, onDrag, onDone) {
    const handle = document.getElementById(handleId);
    handle.addEventListener('mousedown', (e) => {
      e.preventDefault();
      handle.classList.add('dragging');
      document.body.style.cursor = handle.classList.contains('resize-col') ? 'col-resize' : 'row-resize';
      document.body.style.userSelect = 'none';

      const move = (e) => onDrag(e);
      const up = () => {
        handle.classList.remove('dragging');
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        document.removeEventListener('mousemove', move);
        document.removeEventListener('mouseup', up);
        onDone?.();
      };
      document.addEventListener('mousemove', move);
      document.addEventListener('mouseup', up);
    });
  }

  // Sidebar resize
  makeDraggable('resize-sidebar', (e) => {
    const w = Math.max(150, Math.min(e.clientX, main.clientWidth * 0.4));
    main.style.setProperty('--sidebar-w', w + 'px');
  });

  // Editor / log split — column index 2 (editor) gets a flex-basis
  makeDraggable('resize-editor', (e) => {
    const mainRect = main.getBoundingClientRect();
    const sidebarW = document.getElementById('sidebar').offsetWidth + 4; // + handle
    const available = mainRect.width - sidebarW - 4; // - second handle
    const editorLeft = mainRect.left + sidebarW + 4;
    const editorW = Math.max(200, Math.min(e.clientX - editorLeft, available - 200));
    const fraction = editorW / available;
    main.style.gridTemplateColumns =
      `var(--sidebar-w, 260px) 4px ${fraction}fr 4px ${1 - fraction}fr`;
  });

  // Latest panel vertical resize
  makeDraggable('resize-latest', (e) => {
    const panel = document.getElementById('latest-panel');
    const logPanel = document.getElementById('log-panel');
    const logRect = logPanel.getBoundingClientRect();
    const h = Math.max(60, logRect.bottom - e.clientY);
    panel.style.setProperty('--latest-h', h + 'px');
  });
}

// ── Theme switcher ──
function initTheme() {
  const btn = document.getElementById('theme-btn');
  const saved = localStorage.getItem('lsp-debugger-theme');
  if (saved) {
    document.documentElement.dataset.theme = saved;
  }
  updateThemeBtn();

  btn.addEventListener('click', () => {
    const current = getEffectiveTheme();
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('lsp-debugger-theme', next);
    updateThemeBtn();
  });
}

function getEffectiveTheme() {
  const explicit = document.documentElement.dataset.theme;
  if (explicit) return explicit;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function updateThemeBtn() {
  const btn = document.getElementById('theme-btn');
  btn.textContent = getEffectiveTheme() === 'dark' ? 'Light' : 'Dark';
}

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  buildSidebar();
  connect();

  document.getElementById('send-btn').addEventListener('click', sendMessage);
  document.getElementById('restart-btn').addEventListener('click', restartLsp);
  document.getElementById('clear-btn').addEventListener('click', clearLog);

  // Ctrl+Enter to send, paste detection for full JSON-RPC messages
  const paramsEditor = document.getElementById('params-editor');
  paramsEditor.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      sendMessage();
    }
  });
  paramsEditor.addEventListener('paste', () => {
    // run after the paste content is applied
    setTimeout(() => tryExtractJsonRpc(paramsEditor), 0);
  });

  // Log filters
  for (const btn of document.querySelectorAll('.filter-toggle')) {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      const dir = btn.dataset.dir;
      logFilters[dir] = btn.classList.contains('active');
      applyFilters();
    });
  }
  document.getElementById('log-filter-text').addEventListener('input', (e) => {
    logFilters.text = e.target.value;
    applyFilters();
  });

  // Latest panel close
  document.getElementById('latest-close').addEventListener('click', () => {
    document.getElementById('latest-panel').hidden = true;
  });

  // History
  document.getElementById('clear-history-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    clearHistory();
  });
  document.getElementById('replay-history-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    replayHistory();
  });

  // Resizable panels
  setupResize();

  // Method autocomplete
  setupAutocomplete();

  // select initialize by default
  selectMessage(LSP_MESSAGES[0]);
});
