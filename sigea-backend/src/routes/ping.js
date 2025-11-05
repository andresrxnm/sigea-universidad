// src/routes/ping.js
const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.json({ ok: true, message: 'pong', now: new Date() });
});

module.exports = router;
