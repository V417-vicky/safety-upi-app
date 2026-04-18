const express = require('express');
const router = express.Router();

const SPAM_KEYWORDS = ['win','lottery','urgent','click link','claim','prize',
  'congratulations','free money','otp','verify now','winner','jackpot'];

let chatHistory = {};

router.get('/history/:userId', (req, res) => {
  const msgs = chatHistory[req.params.userId] || [];
  res.json({ messages: msgs });
});

router.post('/send', (req, res) => {
  const { userId = 'default', text, from = 'user' } = req.body;
  const msgLower = text.toLowerCase();
  const foundKeywords = SPAM_KEYWORDS.filter(kw => msgLower.includes(kw));
  const spamScore = Math.min(foundKeywords.length * 20, 100);
  const isFraud = spamScore >= 40;

  const msg = {
    id: Date.now().toString(),
    from, text, timestamp: new Date().toISOString(),
    fraud: isFraud ? { result: 'Fraud', risk_score: spamScore, keywords: foundKeywords } : null
  };

  if (!chatHistory[userId]) chatHistory[userId] = [];
  chatHistory[userId].push(msg);

  res.json(msg);
});

module.exports = router;
