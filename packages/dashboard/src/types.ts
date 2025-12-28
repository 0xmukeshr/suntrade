// Type definitions for Solar Trading Dashboard

export interface Household {
  household_id: string;
  name: string;
  hour: number;
  production_kw: number;
  consumption_kw: number;
  net_kw: number;
  status: 'surplus' | 'deficit' | 'balanced';
  reputation: number;
  solar_capacity_kw: number;
}

export interface HouseholdsState {
  hour: number;
  timestamp: string;
  households: Household[];
  summary: {
    total_production_kw: number;
    total_consumption_kw: number;
    surplus_count: number;
    deficit_count: number;
  };
}

export interface Forecast {
  household_id: string;
  forecast_kw: [number, number];
  confidence: number;
  current_hour: number;
  forecast_hours: [number, number];
  validated?: boolean;
  trust_score?: number;
  receipt?: InferenceReceipt;
}

export interface Trade {
  trade_id: string;
  supplier_id: string;
  supplier_name: string;
  buyer_id: string;
  buyer_name: string;
  quantity_kw: number;
  price_per_kwh: number;
  total_value: number;
  timestamp: string;
  receipt_cid?: string;
}

export interface TradesResponse {
  hour: number;
  market_price: MarketPrice;
  trades: Trade[];
  count: number;
  total_traded_kw: number;
  total_value_inr: number;
}

export interface MarketPrice {
  price_per_kwh: number;
  currency: string;
  components: {
    base_price: number;
    imbalance_factor: number;
    time_factor: number;
  };
  market_state: {
    supply_kw: number;
    demand_kw: number;
    supply_ratio: number;
    is_peak_hour: boolean;
  };
}

export interface LeaderboardEntry {
  rank: number;
  household_id: string;
  name: string;
  reputation: number;
  tier: string;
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
    poi: {
      redundant_inference: boolean;
      agreement_score: number;
      matching_count: number;
      total_count: number;
    };
    latency_ms: {
      min: number;
      max: number;
      avg: number;
    };
  };
  trust: {
    pouw_score: number;
    deterministic_checks: string[];
  };
  economics: {
    usage_unit: string;
    x402_preview: {
      price_per_call: string;
      total_cost: string;
      currency: string;
    };
  };
  identity: {
    standard: string;
    agent_id: string;
    capabilities: string[];
  };
  ipfs_cid?: string;
}
