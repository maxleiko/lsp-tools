/**
 * Handles LSP JSON-RPC framing over stdio.
 * LSP messages use Content-Length headers followed by \r\n\r\n and then the JSON body.
 */
export class LspTransport {
  constructor(childProcess) {
    this.child = childProcess;
    this.buffer = Buffer.alloc(0);
    this.onMessage = null;
    this.onError = null;
    this.onClose = null;

    this.child.stdout.on('data', (chunk) => this._onData(chunk));
    this.child.stderr.on('data', (chunk) => {
      this.onError?.(chunk.toString());
    });
    this.child.on('close', (code) => {
      this.onClose?.(code);
    });
  }

  send(message) {
    const json = JSON.stringify(message);
    const contentLength = Buffer.byteLength(json, 'utf-8');
    const header = `Content-Length: ${contentLength}\r\n\r\n`;
    this.child.stdin.write(header + json);
  }

  _onData(chunk) {
    this.buffer = Buffer.concat([this.buffer, chunk]);
    this._parseMessages();
  }

  _parseMessages() {
    while (true) {
      const headerEnd = this.buffer.indexOf('\r\n\r\n');
      if (headerEnd === -1) return;

      const headerStr = this.buffer.subarray(0, headerEnd).toString('utf-8');
      const match = headerStr.match(/Content-Length:\s*(\d+)/i);
      if (!match) {
        // skip malformed header
        this.buffer = this.buffer.subarray(headerEnd + 4);
        continue;
      }

      const contentLength = parseInt(match[1], 10);
      const messageStart = headerEnd + 4;
      const messageEnd = messageStart + contentLength;

      if (this.buffer.length < messageEnd) return; // wait for more data

      const body = this.buffer.subarray(messageStart, messageEnd).toString('utf-8');
      this.buffer = this.buffer.subarray(messageEnd);

      try {
        const message = JSON.parse(body);
        this.onMessage?.(message);
      } catch {
        this.onError?.(`Failed to parse LSP message: ${body}`);
      }
    }
  }

  kill() {
    this.child.kill();
  }
}
