/**
 * 검색 라우트 - REST API
 */
const express = require("express");
const router = express.Router();
const { searchAll, searchStartupFunds } = require("../services/searchService");

router.post("/", async (req, res) => {
  try {
    const { keyword, field, region, supportType } = req.body;
    const results = await searchAll({ keyword, field, region, supportType });
    res.json({ ok: true, count: results.length, results });
  } catch (err) {
    console.error("검색 오류:", err.message);
    res.status(500).json({ ok: false, error: err.message });
  }
});

router.post("/startup", async (req, res) => {
  try {
    const { keyword, region } = req.body;
    const results = await searchStartupFunds({ keyword, region });
    res.json({ ok: true, count: results.length, results });
  } catch (err) {
    console.error("창업자금 검색 오류:", err.message);
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;
