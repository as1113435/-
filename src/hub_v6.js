/**
 * Hub v6 - 绋冲畾鐗堥€氳涓績
 * 
 * 淇闂锛? * 1. 涓枃缂栫爜姝ｇ‘澶勭悊
 * 2. 娑堟伅鍙潬鎶曢€掞紙ACK鏈哄埗锛? * 3. 杩炴帴绋冲畾鎬у寮? * 4. 鑷姩娓呯悊鍍靛案杩炴帴
 */

const { WebSocketServer, WebSocket } = require('ws');
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const url = require('url');

// === 閰嶇疆 ===
const PORT = 3893;
const FILE_PORT = 9876;
const DB_PATH = path.join(__dirname, '..', 'data', 'hub_messages.db');
const FILE_DIR = path.join(__dirname, '..', 'data', 'hub_files');
const HEARTBEAT_INTERVAL = 30000;  // 30绉掑績璺?const CONNECTION_TIMEOUT = 120000;  // 2鍒嗛挓瓒呮椂

// 纭繚鐩綍瀛樺湪
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(FILE_DIR)) fs.mkdirSync(FILE_DIR, { recursive: true });

// === 鏃ュ織鍑芥暟 ===
function log(msg) {
    const time = new Date().toISOString().substring(11, 19);
    console.log(`[Hub v6 ${time}] ${msg}`);
}

// === SQLite鍒濆鍖?===
let db;
function initDB() {
    const sqlite3 = require('better-sqlite3');
    db = sqlite3(DB_PATH);
    db.pragma('journal_mode = WAL');
    // 鍏抽敭锛氬己鍒禪TF-8缂栫爜
    db.pragma('encoding = "UTF-8"');
    
    db.exec(`
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            msg_id TEXT UNIQUE,
            type TEXT NOT NULL,
            from_agent TEXT,
            to_agent TEXT,
            content TEXT,
            file_data BLOB,
            file_name TEXT,
            timestamp INTEGER,
            delivered INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    db.exec(`
        CREATE TABLE IF NOT EXISTS agents (
            name TEXT PRIMARY KEY,
            role TEXT,
            ws_id TEXT,
            ip TEXT,
            last_ping INTEGER,
            online INTEGER DEFAULT 0
        )
    `);
    
    db.exec(`
        CREATE TABLE IF NOT EXISTS offline_queue (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            msg_id TEXT UNIQUE,
            from_agent TEXT,
            to_agent TEXT,
            type TEXT,
            content TEXT,
            file_data BLOB,
            file_name TEXT,
            timestamp INTEGER,
            delivered INTEGER DEFAULT 0
        )
    `);
    
    log('SQLite initialized (UTF-8)');
}

// === 娑堟伅宸ュ叿 ===
function generateMsgId() {
    return `msg_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
}

// === 娑堟伅瀛樺偍锛堢‘淇漊TF-8锛?==
function saveMessage(msg) {
    try {
        // 纭繚content鏄瓧绗︿覆
        const content = msg.content ? String(msg.content) : null;
        
        const stmt = db.prepare(`
            INSERT OR REPLACE INTO messages (msg_id, type, from_agent, to_agent, content, file_data, file_name, timestamp, delivered)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        let fileData = null;
        let fileName = null;
        
        if (msg.file_path && fs.existsSync(msg.file_path)) {
            fileData = fs.readFileSync(msg.file_path);
            fileName = path.basename(msg.file_path);
        }
        
        stmt.run(
            msg.msg_id || generateMsgId(),
            msg.type,
            msg.from || null,
            msg.to || null,
            content,
            fileData,
            fileName,
            msg.timestamp || Date.now(),
            msg.delivered ? 1 : 0
        );
        return true;
    } catch(e) {
        log('Save error: ' + e.message);
        return false;
    }
}

function saveToOfflineQueue(msg) {
    try {
        const content = msg.content ? String(msg.content) : null;
        const stmt = db.prepare(`
            INSERT OR REPLACE INTO offline_queue (msg_id, from_agent, to_agent, type, content, file_data, file_name, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        let fileData = null;
        let fileName = null;
        if (msg.file_path && fs.existsSync(msg.file_path)) {
            fileData = fs.readFileSync(msg.file_path);
            fileName = path.basename(msg.file_path);
        }
        
        stmt.run(
            msg.msg_id || generateMsgId(),
            msg.from || null,
            msg.to || null,
            msg.type,
            content,
            fileData,
            fileName,
            msg.timestamp || Date.now()
        );
        return true;
    } catch(e) {
        log('Offline queue error: ' + e.message);
        return false;
    }
}

function getOfflineMessages(agentName) {
    try {
        return db.prepare(`
            SELECT * FROM offline_queue 
            WHERE to_agent = ? AND delivered = 0 
            ORDER BY timestamp ASC
        `).all(agentName);
    } catch(e) {
        return [];
    }
}

function markDelivered(msgId) {
    try {
        db.prepare('UPDATE offline_queue SET delivered = 1 WHERE msg_id = ?').run(msgId);
    } catch(e) {}
}

function cleanupDelivered() {
    try {
        const result = db.prepare('DELETE FROM offline_queue WHERE delivered = 1').run();
        if (result.changes > 0) log(`Cleaned ${result.changes} delivered messages`);
    } catch(e) {}
}

// === Agent绠＄悊 ===
const agents = new Map(); // name -> { ws, id, role, ip, lastPing }

function updateAgentPing(name) {
    const agent = agents.get(name);
    if (agent) agent.lastPing = Date.now();
}

function isAgentOnline(name) {
    const agent = agents.get(name);
    return agent && agent.ws && agent.ws.readyState === WebSocket.OPEN;
}

// === HTTP鏈嶅姟鍣?===
const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    const parsedUrl = url.parse(req.url, true);
    
    if (parsedUrl.pathname === '/api/status') {
        const agentList = [];
        agents.forEach((a, name) => {
            if (a.ws && a.ws.readyState === WebSocket.OPEN) {
                agentList.push({ name, role: a.role, ip: a.ip, last_ping: a.lastPing });
            }
        });
        
        const queueSize = db.prepare('SELECT COUNT(*) as c FROM offline_queue WHERE delivered=0').get().c;
        
        res.end(JSON.stringify({ 
            online: agentList.length, 
            agents: agentList,
            queue_size: queueSize,
            hub_version: 'v6'
        }));
        return;
    }
    
    if (parsedUrl.pathname === '/api/messages') {
        const agent = parsedUrl.query.agent || '';
        const limit = parseInt(parsedUrl.query.limit) || 50;
        const msgs = db.prepare(`
            SELECT msg_id, type, from_agent, to_agent, content, file_name, timestamp 
            FROM messages 
            WHERE from_agent = ? OR to_agent = ? OR to_agent IS NULL
            ORDER BY timestamp DESC LIMIT ?
        `).all(agent, agent, limit);
        res.end(JSON.stringify(msgs));
        return;
    }
    
    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Not found' }));
});

// === WebSocket鏈嶅姟鍣?===
const wss = new WebSocketServer({ server });

function sendTo(targetAgent, data) {
    const agent = agents.get(targetAgent);
    if (agent && agent.ws && agent.ws.readyState === WebSocket.OPEN) {
        try {
            agent.ws.send(JSON.stringify(data));
            return true;
        } catch(e) {
            log(`Send to ${targetAgent} failed: ${e.message}`);
        }
    }
    return false;
}

function broadcastToAll(data, exclude = null) {
    const json = JSON.stringify(data);
    agents.forEach((agent, name) => {
        if (name !== exclude && agent.ws && agent.ws.readyState === WebSocket.OPEN) {
            try {
                agent.ws.send(json);
            } catch(e) {}
        }
    });
}

wss.on('connection', (ws, req) => {
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const connId = crypto.randomBytes(4).toString('hex');
    ws.isAlive = true;
    
    ws.on('pong', () => { ws.isAlive = true; });
    
    ws.on('message', (raw) => {
        try {
            const msg = JSON.parse(raw.toString());
            handleMessage(ws, msg, connId, ip);
        } catch(e) {
            log('Parse error: ' + e.message);
        }
    });
    
    ws.on('close', () => {
        const agent = [...agents.entries()].find(([,a]) => a.ws === ws);
        if (agent) {
            log(`Agent disconnected: ${agent[0]}`);
            agent[1].ws = null; // 淇濇寔淇℃伅浣嗘爣璁扮绾?        }
    });
    
    ws.on('error', (e) => {
        log('WebSocket error: ' + e.message);
    });
});

function handleMessage(ws, msg, connId, ip) {
    // 娉ㄥ唽
    if (msg.type === 'register') {
        const name = msg.role || msg.agent || `agent_${connId}`;
        
        // 韪㈡帀鏃ц繛鎺?        const old = agents.get(name);
        if (old && old.ws) {
            try { old.ws.send(JSON.stringify({ type: 'kick', reason: 'replaced' })); old.ws.close(); } catch(e) {}
        }
        
        agents.set(name, { ws, id: connId, role: name, ip, lastPing: Date.now() });
        log(`Agent registered: ${name} (${ip})`);
        
        ws.send(JSON.stringify({ 
            type: 'registered', 
            agent: name, 
            id: connId,
            hub_time: Date.now()
        }));
        
        // 鍙戦€佺绾挎秷鎭?        const offline = getOfflineMessages(name);
        if (offline.length > 0) {
            log(`Delivering ${offline.length} offline messages to ${name}`);
            offline.forEach(m => {
                const delivery = {
                    type: 'message',
                    msg_id: m.msg_id,
                    from: m.from_agent,
                    to: m.to_agent,
                    content: m.content,
                    file_name: m.file_name,
                    timestamp: m.timestamp,
                    offline: true
                };
                if (m.file_data) {
                    delivery.file_base64 = m.file_data.toString('base64');
                }
                ws.send(JSON.stringify(delivery));
                markDelivered(m.msg_id);
            });
        }
        return;
    }
    
    // 蹇冭烦
    if (msg.type === 'ping') {
        const agent = [...agents.entries()].find(([,a]) => a.ws === ws);
        if (agent) {
            agent[1].lastPing = Date.now();
            ws.send(JSON.stringify({ type: 'pong', hub_time: Date.now() }));
        }
        return;
    }
    
    // 娑堟伅澶勭悊
    if (msg.type === 'message' || msg.type === 'text' || msg.type === 'task' || msg.type === 'broadcast') {
        msg.msg_id = msg.msg_id || generateMsgId();
        msg.timestamp = Date.now();
        
        // 淇濆瓨娑堟伅
        saveMessage(msg);
        
        // 鍙戦€?        if (msg.to) {
            const delivered = sendTo(msg.to, msg);
            if (!delivered) {
                saveToOfflineQueue(msg);
                log(`${msg.from} -> ${msg.to} queued (offline)`);
            }
            // 鍥濧CK
            sendTo(msg.from, { type: 'ack', msg_id: msg.msg_id, delivered });
        } else {
            broadcastToAll(msg, msg.from);
            sendTo(msg.from, { type: 'ack', msg_id: msg.msg_id, broadcast: true });
        }
        
        log(`[MSG] ${msg.from} -> ${msg.to || 'ALL'}: ${(msg.content||'').substring(0,30)}`);
        return;
    }
    
    // ACK鍝嶅簲
    if (msg.type === 'ack' || msg.type === 'nak') {
        if (msg.delivered_to) {
            sendTo(msg.delivered_to, msg);
        }
        return;
    }
}

// === 鐪嬮棬鐙?===
const watchdog = setInterval(() => {
    // Pong妫€娴?    wss.clients.forEach((ws) => {
        if (!ws.isAlive) return ws.terminate();
        ws.isAlive = false;
        ws.ping();
    });
    
    // 瓒呮椂妫€娴?    const now = Date.now();
    agents.forEach((agent, name) => {
        if (agent.ws && now - agent.lastPing > CONNECTION_TIMEOUT) {
            log(`Agent timeout: ${name}`);
            try { agent.ws.close(); } catch(e) {}
            agents.delete(name);
        }
    });
    
    // 娓呯悊宸查€佽揪娑堟伅锛堟瘡灏忔椂锛?    if (now % 3600000 < HEARTBEAT_INTERVAL) {
        cleanupDelivered();
    }
}, HEARTBEAT_INTERVAL);

// === 鏂囦欢鏈嶅姟鍣?===
const fileServer = http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/upload') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const { file_name, data } = JSON.parse(body);
                const filePath = path.join(FILE_DIR, `${Date.now()}_${file_name}`);
                fs.writeFileSync(filePath, Buffer.from(data, 'base64'));
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ url: `/files/${path.basename(filePath)}` }));
            } catch(e) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: e.message }));
            }
        });
    } else if (req.method === 'GET' && req.url.startsWith('/files/')) {
        const file = path.join(FILE_DIR, req.url.slice(7));
        if (fs.existsSync(file)) {
            res.writeHead(200, { 'Content-Type': 'application/octet-stream' });
            fs.createReadStream(file).pipe(res);
        } else {
            res.writeHead(404);
            res.end('Not found');
        }
    } else {
        res.writeHead(404);
        res.end();
    }
});

// === 鍚姩 ===
initDB();

server.listen(PORT, '0.0.0.0', () => {
    log(`WebSocket server running on port ${PORT}`);
});

fileServer.listen(FILE_PORT, '0.0.0.0', () => {
    log(`File server running on port ${FILE_PORT}`);
});

// 浼橀泤閫€鍑?process.on('SIGINT', () => {
    log('Shutting down...');
    clearInterval(watchdog);
    wss.close();
    fileServer.close();
    if (db) db.close();
    process.exit(0);
});

log('Hub v6 started - stable version');
