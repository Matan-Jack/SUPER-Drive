// Sends and receives length-prefixed messages to/from the C++ file server.
// Protocol for both requests and responses: [4 bytes length prefix][payload bytes...]
const net = require("net");

let fileServerIp = null;
let fileServerPort = null;

function configure(ip, port) {
  fileServerIp = ip;
  fileServerPort = port;
}

/**
 * Read exactly N bytes from a TCP socket.
 * TCP is a stream, so 'data' events may deliver partial chunks.
 * @param {net.Socket} socket
 * @param {{ buffer: Buffer }} state - holds leftover bytes between reads
 * @param {number} n - number of bytes to read
 * @returns {Promise<Buffer>}
 */
function readExactly(socket, state, n) {
  return new Promise((resolve, reject) => {
    // If we already have enough buffered bytes, return them immediately.
    if (state.buffer.length >= n) {
      const out = state.buffer.subarray(0, n);
      state.buffer = state.buffer.subarray(n);
      return resolve(out);
    }
    function onData(chunk) {
      state.buffer = Buffer.concat([state.buffer, chunk]);
      if (state.buffer.length >= n) {
        cleanup();
        const out = state.buffer.subarray(0, n);
        state.buffer = state.buffer.subarray(n);
        resolve(out);
      }
    }
    function onError(err) {
      cleanup();
      reject(err);
    }
    function onClose() {
      cleanup();
      reject(new Error("Connection closed before receiving enough data"));
    }
    function cleanup() {
      socket.off("data", onData);
      socket.off("error", onError);
      socket.off("close", onClose);
    }
    socket.on("data", onData);
    socket.on("error", onError);
    socket.on("close", onClose);
  });
}

/**
 * One round-trip:
 * - connect
 * - send length-prefixed command
 * - receive length-prefixed response
 * - return payload as UTF-8 string (raw)
 * NOTE: We assume the length prefix is big-endian (network byte order).
 *
 * @param {string} command
 * @returns {Promise<string>}
 */
function sendCommandAndReceiveRaw(command) {
  return new Promise((resolve, reject) => {
    if (!fileServerIp || !fileServerPort) {
        return reject(new Error("File server IP or port not configured."));
    }
    const socket = new net.Socket();
    const state = { buffer: Buffer.alloc(0) };
    let done = false;
    function finishOk(value) {
      if (done) return;
      done = true;
      socket.destroy();
      resolve(value);
    }
    function finishErr(err) {
      if (done) return;
      done = true;
      socket.destroy();
      reject(err);
    }
    socket.on("error", (err) => {
      console.error("Socket Error:", err); // DEBUGGING
      finishErr(err);
    });
    socket.on('timeout', () => {
      console.error('Socket connection timed out.');
      finishErr(new Error('Connection timed out.'));
    });
    socket.setTimeout(5000); // 5 second timeout
    socket.on("connect", async () => {
      socket.setTimeout(0); // Clear the timeout on successful connection
      try {
        // New protocol: send length-prefixed message
        const commandBuf = Buffer.from(command, 'utf-8');
        const lenBuf = Buffer.alloc(4);
        lenBuf.writeUInt32BE(commandBuf.length, 0);

        // Send length prefix, then the command
        socket.write(lenBuf);
        socket.write(commandBuf);

        // Receive response (this part remains the same)
        const resLenBuf = await readExactly(socket, state, 4);
        const payloadLen = resLenBuf.readUInt32BE(0);
        const payloadBuf = await readExactly(socket, state, payloadLen);
        const raw = payloadBuf.toString("utf-8");
        finishOk(raw);
      } catch (e) {
        finishErr(e);
      }
    });
    // Start connection
    socket.connect(fileServerPort, fileServerIp);
  });
}
/*
our function is an auxiliary model and it only exists within this file.
No other file "sees" it, so in order for a web server to be able to use it,
we must export it (i.e. "These are the things I agree that other files will use from me")
*/
module.exports = { sendCommandAndReceiveRaw, configure };