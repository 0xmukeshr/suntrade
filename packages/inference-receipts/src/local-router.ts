import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5010;

// Mock Miners
const MINERS = [
  { id: 'miner-1', address: '0x123...abc', models: ['llama-3-8b'], status: 'online' },
  { id: 'miner-2', address: '0x456...def', models: ['llama-3-8b'], status: 'online' },
  { id: 'miner-3', address: '0x789...ghi', models: ['llama-3-8b'], status: 'online' },
];

// Sessions store
const sessions: Record<string, any> = {};

app.get('/api/v1/info', (req, res) => {
  res.json({ version: '1.0.0', network: 'cortensor-local-mock', miners_count: MINERS.length });
});

app.get('/api/v1/status', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/v1/miners', (req, res) => {
  res.json(MINERS);
});

app.post('/api/v1/sessions', (req, res) => {
  const { model, providers } = req.body;
  const sessionId = uuidv4();
  sessions[sessionId] = {
    id: sessionId,
    status: 'active',
    model: model || 'llama-3-8b',
    providers: providers || 3,
    created_at: new Date().toISOString(),
  };
  console.log(`[Local Router] Created session ${sessionId}`);
  res.json(sessions[sessionId]);
});

app.post('/api/v1/sessions/:id/infer', (req, res) => {
  const { prompt } = req.body;
  const sessionId = req.params.id;
  
  if (!sessions[sessionId]) {
    return res.status(404).json({ error: 'Session not found' });
  }

  // Artificial latency
  const latency = Math.floor(Math.random() * 200) + 100;
  
  // Simplified solar forecast logic (same as local mock but served via API)
  const forecast = [
    (Math.random() * 5).toFixed(2),
    (Math.random() * 5).toFixed(2)
  ];
  
  const output = JSON.stringify({
    forecast_kw: forecast.map(Number),
    confidence: 0.95
  });

  setTimeout(() => {
    res.json({
      output,
      usage: { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 },
      metrics: { latency_ms: latency }
    });
  }, latency);
});

app.listen(PORT, () => {
  console.log(`🚀 Cortensor Local Router running at http://localhost:${PORT}`);
});
