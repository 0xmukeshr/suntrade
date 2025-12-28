/**
 * Receipt Builder
 * Assembles full Inference Receipt with all components
 */

import type { 
  InferenceReceipt, 
  ValidatorResult, 
  PoIResult, 
  PoUWResult,
  LatencyMetrics 
} from '../types/receipt.js';

const RECEIPT_VERSION = '0.1';
const AGENT_ID = 'solar-trading-inference-agent-v1';
const ERC_8004_STANDARD = 'ERC-8004-draft';

// x402 pricing (COR tokens per inference call)
const PRICE_PER_CALL = 0.2;

export interface ReceiptInput {
  promptHash: string;
  taskType: string;
  promptPreview: string;
  results: ValidatorResult[];
  poiResult: PoIResult;
  pouwResult: PoUWResult;
}

/**
 * Build complete Inference Receipt
 */
export function buildReceipt(input: ReceiptInput): InferenceReceipt {
  const latencyMetrics = computeLatencyMetrics(input.results);
  const totalCost = PRICE_PER_CALL * input.results.length;
  
  return {
    receipt_version: RECEIPT_VERSION,
    timestamp: Math.floor(Date.now() / 1000),
    
    what: {
      prompt_hash: input.promptHash,
      task_type: input.taskType,
      prompt_preview: input.promptPreview.slice(0, 50) + '...',
    },
    
    who: {
      sessions: input.results.map(r => r.session_id),
      validator_count: input.results.length,
    },
    
    how: {
      poi: input.poiResult,
      latency_ms: latencyMetrics,
    },
    
    trust: {
      pouw_score: input.pouwResult.pouw_score,
      deterministic_checks: input.pouwResult.deterministic_checks,
    },
    
    economics: {
      usage_unit: 'inference_call',
      x402_preview: {
        price_per_call: `${PRICE_PER_CALL} COR`,
        total_cost: `${totalCost.toFixed(1)} COR`,
        currency: 'COR',
      },
    },
    
    identity: {
      standard: ERC_8004_STANDARD,
      agent_id: AGENT_ID,
      capabilities: [
        'forecast_validation',
        'consensus',
        'audit',
        'solar_trading',
      ],
    },
  };
}

/**
 * Compute latency statistics
 */
function computeLatencyMetrics(results: ValidatorResult[]): LatencyMetrics {
  const latencies = results.map(r => r.latency_ms);
  
  return {
    min: Math.min(...latencies),
    max: Math.max(...latencies),
    avg: Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length),
  };
}

/**
 * Generate mock IPFS CID (for demo)
 * In production: Use actual IPFS storage
 */
export function generateMockIpfsCid(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const randomStr = Array.from({ length: 44 }, () => 
    chars[Math.floor(Math.random() * chars.length)]
  ).join('');
  return `Qm${randomStr}`;
}
