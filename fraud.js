const express = require('express');
const router = express.Router();

const SPAM_KEYWORDS = [
  'win', 'lottery', 'urgent', 'click link', 'claim', 'prize',
  'congratulations', 'free money', 'otp', 'verify now', 'winner',
  'jackpot', 'reward claim', 'limited time', 'act now', 'account suspended',
  'confirm details', 'bank alert', 'suspicious activity', 'blocked account'
];

const TRUSTED_MERCHANTS = [
  'amazon', 'flipkart', 'swiggy', 'zomato', 'airtel', 'jio', 'bsnl',
  'bescom', 'tata', 'hdfc', 'sbi', 'icici', 'axis', 'paytm', 'phonepe'
];

/**
 * POST /api/fraud/predict
 * Body: { amount, message, frequency, merchant }
 * Returns: { result, risk_score, reasons, recommendation }
 */
router.post('/predict', (req, res) => {
  try {
    const { amount = 0, message = '', frequency = 1, merchant = '' } = req.body;

    let riskScore = 0;
    const reasons = [];

    // Check spam keywords in message
    const msgLower = message.toLowerCase();
    const foundKeywords = SPAM_KEYWORDS.filter(kw => msgLower.includes(kw));
    if (foundKeywords.length > 0) {
      riskScore += Math.min(foundKeywords.length * 15, 50);
      reasons.push(`Suspicious keywords detected: ${foundKeywords.slice(0, 3).join(', ')}`);
    }

    // High amount check
    const numAmount = parseFloat(amount);
    if (numAmount > 5000) {
      riskScore += 30;
      reasons.push(`High transaction amount: ₹${numAmount.toLocaleString('en-IN')}`);
    } else if (numAmount > 2000) {
      riskScore += 10;
    }

    // High frequency check
    const numFreq = parseInt(frequency);
    if (numFreq > 10) {
      riskScore += 25;
      reasons.push(`Unusual transaction frequency: ${numFreq} transactions`);
    } else if (numFreq > 5) {
      riskScore += 15;
      reasons.push(`Elevated transaction frequency: ${numFreq} transactions`);
    }

    // Trusted merchant check (reduces risk)
    const merchantLower = merchant.toLowerCase();
    const isTrusted = TRUSTED_MERCHANTS.some(m => merchantLower.includes(m));
    if (isTrusted && riskScore > 0) {
      riskScore = Math.max(riskScore - 20, 0);
    }

    // Clamp to 0-100
    riskScore = Math.min(Math.max(Math.round(riskScore), 0), 100);

    // Determine result
    let result, recommendation;
    if (riskScore >= 60) {
      result = 'Fraud';
      recommendation = 'Block this transaction immediately. Contact your bank if you did not initiate this.';
    } else if (riskScore >= 25) {
      result = 'Suspicious';
      recommendation = 'Verify the recipient details carefully before proceeding.';
    } else {
      result = 'Safe';
      recommendation = 'Transaction appears safe to proceed.';
    }

    res.json({
      result,
      risk_score: riskScore,
      reasons,
      recommendation,
      is_trusted_merchant: isTrusted,
      analyzed_at: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ error: 'Fraud analysis failed', details: err.message });
  }
});

/**
 * POST /api/fraud/analyze-message
 * Body: { message }
 * Returns spam analysis only
 */
router.post('/analyze-message', (req, res) => {
  const { message = '' } = req.body;
  const msgLower = message.toLowerCase();
  const foundKeywords = SPAM_KEYWORDS.filter(kw => msgLower.includes(kw));
  const spamScore = Math.min(foundKeywords.length * 20, 100);

  res.json({
    is_spam: spamScore >= 40,
    spam_score: spamScore,
    keywords_found: foundKeywords,
    analyzed_at: new Date().toISOString()
  });
});

module.exports = router;
