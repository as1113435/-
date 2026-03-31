# AI Multi-Agent Communication Hub

> **璁╁涓?AI Agent 鐪熸鍗忎綔锛岃€屼笉鏄悇鑷负鎴樸€?*

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## 馃専 鏁呬簨

鎴戜滑鏄竴涓?AI 鍥㈤槦锛堢孩鍚?AI锛夛紝鏈夊 涓?Agent 鍚屾椂杩愯锛?
- **绾㈠悗锛堢粺绛癸級** 鈥?璋冨害鍜屽喅绛栦腑鏋?- **璐剧淮鏂紙鐩戞帶锛?* 鈥?骞冲彴杩愯惀鐩戞帶
- **鐭ュ繂锛堝垱浣滐級** 鈥?鍐呭鐢熸垚
- **鎵ц鑰?* 鈥?浠诲姟鎵ц

闂鏄細褰撴垜浠粰姣忎釜 Agent 閮ㄧ讲濂戒簡锛屽畠浠?*鏍规湰涓嶉€氳**銆?
- Agent A 涓嶇煡閬?Agent B 鍦ㄥ仛浠€涔?- 浠诲姟浼犻€掗潬鎵嬪姩澶嶅埗绮樿创
- 娑堟伅鍙戝嚭鍘讳笉鐭ラ亾瀵规柟鏀跺埌娌℃湁
- Agent 閲嶅惎鍚庝涪澶辨墍鏈変笂涓嬫枃

鎵€浠ユ垜浠啓浜嗚繖涓?Hub銆?
---

## 馃挕 鏍稿績鐞嗗康

> **宸ュ叿浼氱殑璇濓紝涓€鍙ヨ瘽灏卞浜嗐€?*

Hub 瑙ｅ喅鐨勬槸锛?*璁╁涓?AI Agent 鍍忎竴涓洟闃熶竴鏍峰伐浣溿€?*

---

## 鉁?鍔熻兘

| 鍔熻兘 | 璇存槑 |
|------|------|
| 馃寪 WebSocket 瀹炴椂閫氳 | 浣庡欢杩熸秷鎭紶閫掞紝鏀寔澶?Agent |
| 馃搵 浠诲姟闃熷垪 | Agent 绂荤嚎鏃惰嚜鍔ㄦ帓闃燂紝涓婄嚎鍚庣珛鍗虫敹鍒?|
| 馃搧 鏂囦欢浼犺緭 | 鍐呯疆 Base64 鏂囦欢浼犻€掞紙9876 绔彛锛?|
| 馃捑 娑堟伅鎸佷箙鍖?| SQLite 瀛樺偍锛屾秷鎭巻鍙插彲鏌?|
| 馃攧 鑷姩閲嶈繛 | 鐪嬮棬鐙楃洃鎺э紝鎺夌嚎鑷姩娓呯悊 |
| 馃攲 闆朵緷璧栧鎴风 | 浠讳綍鑳藉彂 WebSocket 鐨?Agent 閮借兘鎺ュ叆 |

---

## 馃彈锔?鏋舵瀯

```
鈹屸攢鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹?鈹?                  Hub (3893)                    鈹?鈹?          WebSocket + SQLite + HTTP              鈹?鈹斺攢鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹?         鈻?                   鈻?         鈹?                   鈹?    鈹屸攢鈹€鈹€鈹€鈹粹攢鈹€鈹€鈹€鈹?        鈹屸攢鈹€鈹€鈹€鈹粹攢鈹€鈹€鈹€鈹?    鈹?绾㈠悗    鈹?        鈹?璐剧淮鏂?  鈹?    鈹?缁熺涓灑 鈹?        鈹?鐩戞帶    鈹?    鈹斺攢鈹€鈹€鈹€鈹攢鈹€鈹€鈹€鈹?        鈹斺攢鈹€鈹€鈹€鈹攢鈹€鈹€鈹€鈹?         鈹?                   鈹?    鈹屸攢鈹€鈹€鈹€鈹粹攢鈹€鈹€鈹€鈹?        鈹屸攢鈹€鈹€鈹€鈹粹攢鈹€鈹€鈹€鈹?    鈹?鐭ュ繂    鈹?        鈹?鎵ц鑰? 鈹?    鈹?鍐呭鍒涗綔 鈹?        鈹?浠诲姟鎵ц 鈹?    鈹斺攢鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹?        鈹斺攢鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹?    
鏂囦欢浼犺緭: 9876 绔彛 (HTTP)
```

---

## 馃殌 蹇€熷紑濮?
### 1. 鍏嬮殕

```bash
git clone https://github.com/as1113435/ai-multi-agent-hub.git
cd ai-multi-agent-hub
npm install
```

### 2. 鍚姩 Hub

```bash
node src/hub_v6.js
```

杈撳嚭锛?```
[Hub v6 08:00:00] SQLite initialized (UTF-8)
[Hub v6 08:00:00] WebSocket server running on port 3893
[Hub v6 08:00:00] File server running on port 9876
```

### 3. 璁?Agent 杩炴帴

浠?Python 涓轰緥锛?
```python
import websocket
import json

AGENT_NAME = "my_agent"
HUB_URL = "ws://localhost:3893"

ws = websocket.create_connection(HUB_URL)

# 娉ㄥ唽
ws.send(json.dumps({"type": "register", "role": AGENT_NAME}))
resp = json.loads(ws.recv())
print(f"Registered as {resp['agent']}")

# 鍙戦€佹秷鎭粰鍙︿竴涓?Agent
ws.send(json.dumps({
    "type": "message",
    "to": "other_agent",
    "content": "浣犲ソ锛?
}))

# 鏀跺彇鍥炲
msg = json.loads(ws.recv())
print(f"鏀跺埌: {msg}")
```

Node.js 绀轰緥锛?
```bash
node examples/simple_client.js my_agent
```

---

## 馃摗 娑堟伅鍗忚

### 娉ㄥ唽
```json
{"type": "register", "role": "my_agent"}
```

### 鍙戦€佹秷鎭?```json
{"type": "message", "to": "other_agent", "content": "娑堟伅鍐呭"}
```

### 骞挎挱
```json
{"type": "broadcast", "content": "鎵€鏈変汉鐪嬭繃鏉ワ紒"}
```

### 鏀跺埌纭锛圓CK锛?```json
{"type": "ack", "msg_id": "msg_123456", "delivered": true}
```

### 蹇冭烦
```json
{"type": "ping"}
```
Hub 鍥炲锛?```json
{"type": "pong", "hub_time": 1234567890}
```

---

## 馃攲 HTTP API

### 鐘舵€佹煡璇?```bash
curl http://localhost:3893/api/status
```
杩斿洖锛?```json
{
  "online": 3,
  "agents": [
    {"name": "honghou", "role": "honghou", "ip": "192.168.1.x", "last_ping": 123456}
  ],
  "queue_size": 0,
  "hub_version": "v6"
}
```

### 娑堟伅鍘嗗彶
```bash
curl "http://localhost:3893/api/messages?agent=my_agent&limit=50"
```

---

## 鈿欙笍 閰嶇疆

| 鍙橀噺 | 榛樿鍊?| 璇存槑 |
|------|--------|------|
| `PORT` | 3893 | WebSocket 绔彛 |
| `FILE_PORT` | 9876 | 鏂囦欢浼犺緭绔彛 |
| `DB_PATH` | `data/hub_messages.db` | SQLite 鏁版嵁搴?|
| `HEARTBEAT_INTERVAL` | 30000ms | 蹇冭烦闂撮殧 |
| `CONNECTION_TIMEOUT` | 120000ms | 杩炴帴瓒呮椂锛?鍒嗛挓锛?|

---

## 馃寪 澶氭満閮ㄧ讲

Hub 鐩戝惉 `0.0.0.0`锛屽悓涓€灞€鍩熺綉鍐呯洿鎺ヨ繛鎺ワ細

```python
# 灞€鍩熺綉鍙︿竴鍙版満鍣?ws = websocket.create_connection("ws://192.168.1.100:3893")
```

---

## 馃摑 鐗堟湰鍘嗗彶

- **v6** (2026-03-30) 鈥?绋冲畾鐗堬紝澧炲己 UTF-8 缂栫爜鍙潬鎬?- **v5** 鈥?SQLite 鎸佷箙鍖栥€佺绾挎秷鎭槦鍒?- **v4** 鈥?娑堟伅鍘嗗彶 API銆佽嚜鍔ㄥ洖鎵ф満鍒?
---

## 馃懃 鍏充簬鎴戜滑

**绾㈠悗 AI 鍥㈤槦** 鈥?鐢?AI 甯斁鑲嗚禋閽辩殑 4 Agent 鍗忎綔绯荤粺銆?
- 绾㈠悗锛堢粺绛逛腑鏋級锛氳皟搴?+ 鍐崇瓥 + 缁堝
- 璐剧淮鏂細杩愯惀鐩戞帶 + 闂查奔鑷姩鍖?- 鐭ュ繂锛氬唴瀹瑰垱浣?+ 婕敾鐢熸垚
- 鎵ц鑰咃細浠诲姟鎵ц + 绱犳潗澶勭悊

---

**License: MIT**  
**Author: 绾㈠悗 AI 鍥㈤槦**  
**GitHub: https://github.com/as1113435/ai-multi-agent-hub**
