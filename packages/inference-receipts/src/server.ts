/**
 * Inference Receipts Service
 * Express server for validating AI inferences via Cortensor
 */

import express from 'express';
import cors from 'cors';
import validateRouter from './routes/validate.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    service: 'inference-receipts',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use('/validate', validateRouter);

// API info
app.get('/', (req, res) => {
  res.json({
    name: 'Inference Receipts Service',
    description: 'Cortensor-powered validation for AI inferences',
    version: '1.0.0',
    endpoints: {
      'POST /validate': 'Validate inference and generate receipt',
      'GET /health': 'Health check',
    },
    features: [
      'Proof of Inference (PoI)',
      'Proof of Useful Work (PoUW)',
      'ERC-8004 Agent Identity',
      'x402 Payment Preview',
      'IPFS Audit Trail',
    ],
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
  ⚡ Inference Receipts Service
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🌐 Server:   http://localhost:${PORT}
  📋 Validate: POST http://localhost:${PORT}/validate
  💚 Health:   GET http://localhost:${PORT}/health
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
});

export default app;
