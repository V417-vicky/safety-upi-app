const express = require('express');
const router = express.Router();

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';

const SYSTEM_PROMPT = `You are PaySafe AI Assistant — a smart, friendly financial assistant built into the PaySafe UPI & payments app.

Your capabilities:
- Help users understand transactions and payments
- Explain fraud warnings and risk scores
- Guide users through app features (Send Money, Recharge, Bill Pay, Tickets, Rewards)
- Answer questions about UPI, NEFT, IMPS payment modes
- Give tips on staying safe from financial fraud
- Help with cashback and rewards queries
- Explain transaction history and risk analytics

Rules:
- Keep responses concise (2-4 sentences max unless explanation is complex)
- Use ₹ for Indian Rupee
- Be warm, reassuring, and professional
- If asked about specific account details you don't have, say so honestly
- Never ask for OTP, PIN, or passwords — remind users PaySafe never asks for these
- Use bullet points for lists, plain text for conversational replies
- Always end fraud-related answers with a safety tip

Common PaySafe features to know:
- Balance: shown on home screen dashboard
- Send Money: UPI transfers with AI fraud detection
- Recharge: Airtel, Jio, Vi, BSNL prepaid
- Bill Pay: Electricity (BESCOM), DTH, Gas
- Tickets: Bus & Movie booking
- Rewards: Earn points on every transaction (1pt = ₹0.25)
- Risk Score: 0-100, shown on every transaction (0-24 Safe, 25-59 Medium, 60+ High Risk)`;

/**
 * POST /api/assistant/chat
 * Body: { messages: [{role, content}], userContext? }
 */
router.post('/chat', async (req, res) => {
  try {
    const { messages = [], userContext = {} } = req.body;

    if (!messages.length) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    // Build context injection
    let contextNote = '';
    if (userContext.balance) contextNote += `User's current balance: ₹${userContext.balance}. `;
    if (userContext.recentTxns) contextNote += `Recent transactions: ${userContext.recentTxns}. `;
    if (userContext.riskAlerts) contextNote += `Active risk alerts: ${userContext.riskAlerts}. `;

    const systemWithContext = SYSTEM_PROMPT + (contextNote ? `\n\nCurrent user context: ${contextNote}` : '');

    const response = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 512,
        system: systemWithContext,
        messages: messages.slice(-10) // keep last 10 messages for context
      })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'Claude API error');
    }

    const data = await response.json();
    const reply = data.content?.[0]?.text || 'Sorry, I could not process that.';

    res.json({
      reply,
      tokens_used: data.usage?.output_tokens || 0,
      timestamp: new Date().toISOString()
    });

  } catch (err) {
    console.error('AI Assistant error:', err.message);
    // Fallback response if API fails
    res.json({
      reply: "I'm having trouble connecting right now. For urgent help, call PaySafe support at 1800-123-4567. Remember: PaySafe will never ask for your PIN or OTP!",
      error: true,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * GET /api/assistant/suggestions
 * Returns quick suggestion chips based on context
 */
router.get('/suggestions', (req, res) => {
  const suggestions = [
    "What is my risk score?",
    "How do I send money safely?",
    "Explain cashback rewards",
    "How to detect fraud?",
    "What is UPI?",
    "How to pay electricity bill?",
    "Why was my transaction flagged?",
    "How to earn more reward points?"
  ];
  res.json({ suggestions });
});

module.exports = router;
