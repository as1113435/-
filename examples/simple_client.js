/**
 * Simple test client for AI Multi-Agent Hub
 * Run: node examples/simple_client.js my_agent_name
 */

const WebSocket = require('ws');

const AGENT_NAME = process.argv[2] || 'test_agent';
const HUB_URL = process.env.HUB_URL || 'ws://localhost:3893';

const ws = new WebSocket(HUB_URL);

ws.on('open', () => {
    console.log(`[${AGENT_NAME}] Connected to Hub`);
    // Register
    ws.send(JSON.stringify({ type: 'register', role: AGENT_NAME }));
});

ws.on('message', (data) => {
    const msg = JSON.parse(data.toString());
    console.log(`[${AGENT_NAME}] Received:`, JSON.stringify(msg));

    if (msg.type === 'registered') {
        console.log(`[${AGENT_NAME}] Registered as ${msg.agent}`);
        // Send a broadcast after registering
        setTimeout(() => {
            ws.send(JSON.stringify({
                type: 'broadcast',
                content: `Hello from ${AGENT_NAME}!`
            }));
        }, 500);
    }

    if (msg.type === 'message' && msg.content) {
        console.log(`[${AGENT_NAME}] Message from ${msg.from}: ${msg.content}`);
        // Reply
        ws.send(JSON.stringify({
            type: 'message',
            to: msg.from,
            content: `Got your message: ${msg.content}`
        }));
    }
});

ws.on('close', () => console.log(`[${AGENT_NAME}] Disconnected`));
ws.on('error', (err) => console.error(`[${AGENT_NAME}] Error:`, err.message));
