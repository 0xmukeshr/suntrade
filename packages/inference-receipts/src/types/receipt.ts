/**
 * Inference Receipt Type Definitions
 * Implements: PoI, PoUW, ERC-8004, x402 preview
 */

export interface ValidatorResult {
  session_id: string;
  output: string;
  latency_ms: number;
  success: boolean;
}

export interface PoIResult {
  redundant_inference: boolean;
  agreement_score: number;
  matching_count: number;
  total_count: number;
}

export interface PoUWResult {
  pouw_score: number;
  deterministic_checks: string[];
  checks_passed: number;
  checks_total: number;
}

export interface LatencyMetrics {
  min: number;
  max: number;
  avg: number;
}

export interface X402Preview {
  price_per_call: string;
  total_cost: string;
  currency: string;
}

export interface InferenceReceipt {
  receipt_version: string;
  timestamp: number;
  
  what: {
    prompt_hash: string;
    task_type: string;
    validation_source: 'sdk' | 'edge';
    prompt_preview?: string;
  };
  
  who: {
    sessions: string[];
    validator_count: number;
  };
  
  how: {
    poi: PoIResult;
    latency_ms: LatencyMetrics;
  };
  
  trust: {
    pouw_score: number;
    deterministic_checks: string[];
  };
  
  economics: {
    usage_unit: string;
    x402_preview: X402Preview;
  };
  
  identity: {
    standard: string;
    agent_id: string;
    capabilities: string[];
  };
  
  ipfs_cid?: string;
}

export interface ValidateRequest {
  prompt: string;
  task_type: string;
  redundancy?: number;
}

export interface ValidateResponse {
  success: boolean;
  receipt?: InferenceReceipt;
  error?: string;
}
