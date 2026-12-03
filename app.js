const express = require('express');

const VERSION = process.env.APP_VERSION || 'local';
const ENVIRONMENT = process.env.APP_ENVIRONMENT || 'Local';
const port = process.env.PORT || 3000;

// Seed data so the demo has something to show.
const transactions = [
  { id: 'TX-1001', pair: 'AUD/USD', side: 'BUY', amount: 25000, rate: 0.6612, status: 'SETTLED' },
  { id: 'TX-1002', pair: 'USD/JPY', side: 'SELL', amount: 10000, rate: 151.42, status: 'SETTLED' },
  { id: 'TX-1003', pair: 'EUR/GBP', side: 'BUY', amount: 50000, rate: 0.8571, status: 'PENDING' }
];

// Currency pairs the desk can trade.
const supportedPairs = ['AUD/USD', 'USD/JPY', 'EUR/GBP', 'AUD/NZD', 'EUR/USD'];

function createApp() {
  const app = express();
  app.use(express.json());

  app.get('/', (req, res) => {
    res.send(`Trading Tx Service v${VERSION} running in ${ENVIRONMENT}`);
  });

  app.get('/health', (req, res) => {
    res.json({ status: 'Healthy', version: VERSION, environment: ENVIRONMENT });
  });

  app.get('/pairs', (req, res) => {
    res.json(supportedPairs);
  });

  app.get('/transactions', (req, res) => {
    res.json(transactions);
  });

  app.get('/transactions/:id', (req, res) => {
    const tx = transactions.find(t => t.id === req.params.id);
    if (!tx) return res.status(404).json({ error: `Transaction ${req.params.id} not found` });
    res.json(tx);
  });

  app.post('/trade', (req, res) => {
    const { pair, side, amount } = req.body || {};
    if (!pair || !side || !amount) {
      return res.status(400).json({ error: 'pair, side and amount are required' });
    }
    const tx = {
      id: `TX-${1001 + transactions.length}`,
      pair,
      side: String(side).toUpperCase(),
      amount: Number(amount),
      rate: null,
      status: 'PENDING'
    };
    transactions.push(tx);
    res.status(201).json(tx);
  });

  return app;
}

if (require.main === module) {
  createApp().listen(port, () => {
    console.log(`Trading Tx Service v${VERSION} (${ENVIRONMENT}) listening on port ${port}`);
  });
}

module.exports = { createApp };
