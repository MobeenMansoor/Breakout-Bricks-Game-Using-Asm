const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');
const { parseState } = require('./state-parser');
const { exec } = require('child_process');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const PORT = 8080;
const BUILD_DIR = path.join(__dirname, '../build');
const STATE_FILE = path.join(BUILD_DIR, 'STATE.BIN');
const INPUT_FILE = path.join(BUILD_DIR, 'INPUT.BIN');

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

let lastFrame = -1;

// Ensure build directory exists
if (!fs.existsSync(BUILD_DIR)) {
    fs.mkdirSync(BUILD_DIR, { recursive: true });
}

// Initialize INPUT.BIN
const initInput = Buffer.alloc(4, 0);
fs.writeFileSync(INPUT_FILE, initInput);

// Handle WebSocket connections
wss.on('connection', (ws) => {
    console.log('Frontend connected.');

    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);
            if (data.type === 'input') {
                // Write input to INPUT.BIN
                // Format: [left, right, launch, pause]
                const inputBuf = Buffer.alloc(4);
                inputBuf[0] = data.left ? 1 : 0;
                inputBuf[1] = data.right ? 1 : 0;
                inputBuf[2] = data.launch ? 1 : 0;
                inputBuf[3] = data.pause ? 1 : 0;
                
                if (!global.lastInputBuf || !inputBuf.equals(global.lastInputBuf)) {
                    global.lastInputBuf = inputBuf;
                    // Write directly to the existing file to avoid DOSBox directory caching issues
                    try {
                        const fd = fs.openSync(INPUT_FILE, 'r+');
                        fs.writeSync(fd, inputBuf, 0, 4, 0);
                        fs.closeSync(fd);
                    } catch (err) {
                        // Fallback if file doesn't exist yet or is locked
                        fs.writeFileSync(INPUT_FILE, inputBuf);
                    }
                }
            }
        } catch (e) {
            console.error('Error handling WS message:', e);
        }
    });

    ws.on('close', () => {
        console.log('Frontend disconnected.');
    });
});

// Poll STATE.BIN at ~60fps (16ms)
setInterval(() => {
    try {
        if (fs.existsSync(STATE_FILE)) {
            const buffer = fs.readFileSync(STATE_FILE);
            const state = parseState(buffer);
            
            if (state && state.game.frame !== lastFrame) {
                lastFrame = state.game.frame;
                
                // Broadcast to all connected clients
                const stateStr = JSON.stringify({ type: 'state', state });
                wss.clients.forEach(client => {
                    if (client.readyState === WebSocket.OPEN) {
                        client.send(stateStr);
                    }
                });
            }
        }
    } catch (e) {
        // Ignore read errors (file might be locked by DOSBox momentarily)
    }
}, 16);

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log('Waiting for DOSBox to write STATE.BIN...');
});
