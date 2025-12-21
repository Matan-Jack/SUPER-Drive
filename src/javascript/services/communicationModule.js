// Sends one line based command to Exercise 2 server and receives one length prefixed response.
// Response format (server -> client (web server)): [4 bytes length prefix][payload bytes...]
// Requests (client -> server) are still line-based (must end with '\n').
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
 * - send "<command>\n"
 * - receive 4 byte length prefix (uint32)
 * - receive payload of that exact length
 * - return payload as UTF-8 string (raw)
 * NOTE: We assume the length prefix is big-endian (network byte order).
 *
 * @param {string} command
 * @returns {Promise<string>}
 */
function sendCommandAndReceiveRaw(command) {
  return new Promise((resolve, reject) => {
    console.log(`Attempting to connect to: ${fileServerIp}:${fileServerPort}`);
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
      console.log("Socket connected successfully.");
      socket.setTimeout(0); // Clear the timeout on successful connection
      try {
        const msg = command.endsWith("\n") ? command : command + "\n";
        socket.write(msg);
        const lenBuf = await readExactly(socket, state, 4);
        const payloadLen = lenBuf.readUInt32BE(0);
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