# 💜 PaySafe — AI-Powered Fintech App

A full-stack PhonePe-style fintech web app with **AI fraud detection** and an **AI Chatbot Assistant** powered by Claude.

## ✨ Features

| Feature | Description |
|---|---|
| 💸 Send Money | UPI simulation with real-time AI fraud detection |
| 📷 Scan & Pay | QR code UI simulation |
| 📱 Recharge | Airtel, Jio, Vi, BSNL prepaid plans |
| ⚡ Pay Bills | Electricity bill payment (BESCOM) |
| 🤖 AI Assistant | Claude-powered chatbot for payments help |
| 💬 P2P Chat | Chat with spam/fraud detection |
| 📊 Dashboard | Balance, transactions, risk scores |
| 🎟 Tickets | Bus & Movie booking simulation |
| 🎁 Rewards | Cashback & points system |

## 🛠 Tech Stack

- **Frontend**: React 18, React Router, CSS3
- **Backend**: Node.js, Express
- **AI**: Anthropic Claude API (claude-sonnet-4-20250514)
- **Deploy**: Vercel (frontend) + Render (backend)

---

## 🚀 Local Setup

### 1. Clone and install

```bash
# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Configure environment variables

**Server** — copy `server/.env.example` → `server/.env`:
```
PORT=5000
CLIENT_URL=http://localhost:3000
ANTHROPIC_API_KEY=sk-ant-xxxxxxxx   ← Get from console.anthropic.com
MONGODB_URI=mongodb://localhost:27017/paysafe
NODE_ENV=development
```

**Client** — copy `client/.env.example` → `client/.env`:
```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_ANTHROPIC_API_KEY=sk-ant-xxxxxxxx
```

### 3. Run locally

```bash
# Terminal 1 — Start backend
cd server && npm run dev
# API running at http://localhost:5000

# Terminal 2 — Start frontend
cd client && npm start
# App running at http://localhost:3000
```

---

## 📡 API Endpoints

### Fraud Detection
```
POST /api/fraud/predict
Body: { amount, message, frequency, merchant }
Response: { result, risk_score, reasons, recommendation }
```

### AI Assistant
```
POST /api/assistant/chat
Body: { messages: [{role, content}], userContext? }
Response: { reply, tokens_used, timestamp }

GET /api/assistant/suggestions
Response: { suggestions: [...] }
```

### Transactions
```
GET  /api/transactions         — List all
POST /api/transactions         — Create new
GET  /api/transactions/analytics — Risk analytics
```

### Chat
```
GET  /api/chat/history/:userId — Chat history
POST /api/chat/send            — Send message (spam analyzed)
```

---

## 🌐 Deployment

### Frontend → Vercel

```bash
cd client
npm run build
# Then deploy /client folder on vercel.com
# Set env var: REACT_APP_ANTHROPIC_API_KEY
```

### Backend → Render

1. Push code to GitHub
2. Go to render.com → New Web Service
3. Connect repo, set root dir to `/server`
4. Build command: `npm install`
5. Start command: `npm start`
6. Add env vars: `ANTHROPIC_API_KEY`, `CLIENT_URL`

---

## 🧠 AI Fraud Detection Logic

```
Risk Score Calculation:
  + 15 pts × spam keyword count  (max 50)
  + 35 pts  if amount > ₹5,000
  + 25 pts  if frequency > 10 transactions
  − 20 pts  if trusted merchant (Amazon, Flipkart, etc.)

Result:
  0–24   → ✅ Safe
  25–59  → ⚠️ Suspicious
  60–100 → 🚨 FRAUD — Block transaction
```

---

## 📁 Project Structure

```
paysafe/
├── client/                  React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   └── AIAssistant.jsx   ← 🤖 New AI Chatbot feature
│   │   ├── utils/
│   │   │   └── fraudDetection.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.js
│   ├── .env.example
│   └── package.json
│
├── server/                  Node.js backend
│   ├── routes/
│   │   ├── fraud.js          ← /api/fraud/predict
│   │   ├── transactions.js   ← /api/transactions
│   │   ├── chat.js           ← /api/chat
│   │   └── aiAssistant.js    ← /api/assistant/chat
│   ├── .env.example
│   ├── index.js
│   └── package.json
│
├── vercel.json              Frontend deploy config
├── render.yaml              Backend deploy config
└── README.md
```

---

## 🔒 Security Notes

- Never commit `.env` files — only commit `.env.example`
- API keys must be set as environment variables on your hosting platform
- The app never stores or logs OTPs, PINs, or passwords
- All API routes use `helmet` middleware for HTTP security headers

---

Made with 💜 | Powered by React + Node.js + Claude AI
