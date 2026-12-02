const http = require("http");
const fs = require("fs");
const path = require("path");
const express = require("express");
const { WebSocketServer, WebSocket } = require("ws");

const PORT = process.env.PORT || 8080;
const CLIENT_DIST = path.join(__dirname, "client", "dist");

// ---------- Express app ----------
const app = express();
app.use(express.json());

// Map<userId, WebSocket>
const clients = new Map();

// REST endpoints
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

app.get("/api/users", (req, res) => {
  res.json({ users: Array.from(clients.keys()).sort() });
});

// Serve built React app (client/dist), fallback to legacy index.html
if (fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST));
  // SPA fallback: any non-API GET returns index.html
  app.get(/^\/(?!api|ws).*/, (req, res) => {
    res.sendFile(path.join(CLIENT_DIST, "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
  });
}

// 404 for unknown API routes
app.use((req, res) => {
  res.status(404).json({ error: "Not Found" });
});

// ---------- HTTP + WebSocket server ----------
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

function send(ws, data) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

function broadcastUsers() {
  const users = Array.from(clients.keys()).sort();
  for (const client of clients.values()) {
    send(client, { type: "users", users });
  }
}

wss.on("connection", (ws) => {
  let currentUserId = null;
  ws.isAlive = true;

  ws.on("pong", () => {
    ws.isAlive = true;
  });

  ws.on("message", (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return send(ws, { type: "error", message: "Invalid JSON" });
    }

    // Register user
    if (msg.type === "register") {
      const userId = String(msg.userId || "").trim();
      if (!userId) {
        return send(ws, { type: "error", message: "Username cannot be empty" });
      }
      if (clients.has(userId) && clients.get(userId) !== ws) {
        return send(ws, { type: "error", message: `Username "${userId}" is already taken` });
      }

      if (currentUserId && clients.get(currentUserId) === ws) {
        clients.delete(currentUserId);
      }

      currentUserId = userId;
      clients.set(currentUserId, ws);

      send(ws, { type: "registered", userId: currentUserId });
      broadcastUsers();
      return;
    }

    // 1:1 direct message
    if (msg.type === "dm") {
      if (!currentUserId) {
        return send(ws, { type: "error", message: "Register a username first" });
      }

      const to = String(msg.to || "").trim();
      const text = String(msg.text || "").trim();
      if (!to || !text) {
        return send(ws, { type: "error", message: "Recipient and message text are required" });
      }
      if (to === currentUserId) {
        return send(ws, { type: "error", message: "Cannot send a DM to yourself" });
      }

      const recipient = clients.get(to);
      if (!recipient || recipient.readyState !== WebSocket.OPEN) {
        return send(ws, { type: "error", message: `${to} is offline` });
      }

      const payload = {
        type: "dm",
        from: currentUserId,
        to,
        text,
        timestamp: Date.now(),
      };

      send(recipient, payload);
      send(ws, payload); // echo back to sender
      return;
    }

    send(ws, { type: "error", message: `Unknown message type: ${msg.type}` });
  });

  ws.on("close", () => {
    if (currentUserId && clients.get(currentUserId) === ws) {
      clients.delete(currentUserId);
      broadcastUsers();
    }
  });

  ws.on("error", (err) => {
    console.error("WebSocket error:", err.message);
  });
});

// Heartbeat: terminate dead connections every 30s
const heartbeatInterval = setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) {
      ws.terminate();
      continue;
    }
    ws.isAlive = false;
    ws.ping();
  }
}, 30000);

wss.on("close", () => clearInterval(heartbeatInterval));

server.listen(PORT, () => {
  console.log(`1:1 WebSocket chat server (Express) running at http://localhost:${PORT}`);
});
