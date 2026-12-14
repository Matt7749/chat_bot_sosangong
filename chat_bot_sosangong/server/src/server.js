/**
 * 소상공인 창업 지원자금 검색 챗봇 - Express 서버
 */
require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const cors = require("cors");
const helmet = require("helmet");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// 라우트
const chatRoute = require("./routes/chat");
const searchRoute = require("./routes/search");
app.use("/api/chat", chatRoute);
app.use("/api/search", searchRoute);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "소상공인 창업지원 챗봇", version: "1.0.0" });
});

// WebSocket 채팅
io.on("connection", (socket) => {
  console.log(`접속: ${socket.id}`);
  socket.on("chat message", async (msg) => {
    try {
      const { handleChat } = require("./services/chatService");
      const result = await handleChat(msg);
      socket.emit("chat response", result);
    } catch (err) {
      socket.emit("chat response", { text: "오류가 발생했습니다. 잠시 후 다시 시도해주세요.", error: true });
    }
  });
  socket.on("disconnect", () => console.log(`종료: ${socket.id}`));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 소상공인 창업지원 챗봇: http://localhost:${PORT}`);
});
