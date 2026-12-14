/**
 * 채팅 라우트 - REST API
 */
const express = require("express");
const router = express.Router();
const { handleChat } = require("../services/chatService");

router.post("/", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "message 필드가 필요합니다." });
    }
    const result = await handleChat(message);
    res.json(result);
  } catch (err) {
    console.error("채팅 오류:", err.message);
    res.status(500).json({ text: "서버 오류가 발생했습니다.", error: true });
  }
});

module.exports = router;
