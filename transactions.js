const express = require('express');
const router = express.Router();

// In-memory store (replace with MongoDB in production)
let transactions = [
  { id: '1', name: 'Rahul Kumar', type: 'debit', amount: 250, date: new Date(), icon: '👤', riskScore: 5, category: 'Transfer', upi: 'rahul@upi' },
  { id: '2', name: 'Airtel Recharge', type: 'debit', amount: 599, date: new Date(Date.now() - 3600000), icon: '📱', riskScore: 2, category: 'Recharge' },
  { id: '3', name: 'Salary Credit', type: 'credit', amount: 45000, date: new Date(Date.now() - 86400000), icon: '🏦', riskScore: 0, category: 'Income' },
  { id: '4', name: 'BESCOM Electricity', type: 'debit', amount: 1200, date: new Date(Date.now() - 172800000), icon: '⚡', riskScore: 3, category: 'Bill' },
  { id: '5', name: 'Unknown Sender', type: 'debit', amount: 8500, date: new Date(Date.now() - 259200000), icon: '⚠️', riskScore: 85, category: 'Transfer' },
];

// GET all transactions
router.get('/', (req, res) => {
  const { limit = 20, category, type } = req.query;
  let filtered = [...transactions];
  if (category) filtered = filtered.filter(t => t.category === category);
  if (type) filtered = filtered.filter(t => t.type === type);
  res.json({ transactions: filtered.slice(0, parseInt(limit)), total: filtered.length });
});

// POST new transaction
router.post('/', (req, res) => {
  const txn = { ...req.body, id: Date.now().toString(), date: new Date() };
  transactions.unshift(txn);
  res.status(201).json(txn);
});

// GET analytics
router.get('/analytics', (req, res) => {
  const total = transactions.length;
  const highRisk = transactions.filter(t => t.riskScore >= 60).length;
  const avgRisk = Math.round(transactions.reduce((a, t) => a + t.riskScore, 0) / total);
  const totalSpent = transactions.filter(t => t.type === 'debit').reduce((a, t) => a + t.amount, 0);
  const totalReceived = transactions.filter(t => t.type === 'credit').reduce((a, t) => a + t.amount, 0);

  res.json({ total, highRisk, avgRisk, totalSpent, totalReceived,
    riskDistribution: {
      safe: transactions.filter(t => t.riskScore < 25).length,
      medium: transactions.filter(t => t.riskScore >= 25 && t.riskScore < 60).length,
      high: transactions.filter(t => t.riskScore >= 60).length
    }
  });
});

module.exports = router;
