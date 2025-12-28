/**
 * Cortensor Router v1 SDK Client
 * Production-ready wrapper for Cortensor Router API
 * Docs: https://cortensor.network/docs/api
 */

import axios, { AxiosInstance, AxiosError } from 'axios';
import axiosRetry from 'axios-retry';
import { v4 as uuidv4 } from 'uuid';
import type { ValidatorResult } from '../types/receipt.js';

// Configuration
const CONFIG = {
  BaseUrl: process.env.CORTENSOR_ROUTER_URL || 'http://localhost:5010',
  ApiKey: process.env.CORTENSOR_API_KEY || 'demo-key',
  UseMock: process.env.CORTENSOR_USE_MOCK === 'true',
  SimulateFailure: process.env.SIMULATE_SDK_FAILURE === 'true',
  Timeout: 30000,
  Retries: 3,
};

// Types
export interface ValidatorResult {
  session_id: string;
  output: string;
  latency_ms: number;
  success: boolean;
  validation_source?: 'sdk' | 'edge';
}

interface RouterInfo {
  version: string;
  network: string;
  miners_count: number;
}

interface Miner {
  id: string;
  address: string;
  models: string[];
  status: 'online' | 'busy' | 'offline';
}

interface Session {
  id: string;
  status: 'created' | 'active' | 'completed' | 'failed';
  model: string;
  providers: number;
  created_at: string;
}

interface InferenceResponse {
  output: string;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  metrics: {
    latency_ms: number;
  };
}

/**
 * Production-Ready Cortensor Client
 */
export class CortensorClient {
  private client: AxiosInstance;
  
  constructor() {
    this.client = axios.create({
      baseURL: `${CONFIG.BaseUrl}/api/v1`,
      headers: {
        'Authorization': `Bearer ${CONFIG.ApiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Cortensor-Solar-Agent/1.0',
      },
      timeout: CONFIG.Timeout,
    });

    // Configure robust retries
    axiosRetry(this.client, { 
      retries: CONFIG.Retries,
      retryDelay: axiosRetry.exponentialDelay,
      retryCondition: (error) => {
        return axiosRetry.isNetworkOrIdempotentRequestError(error) || 
               error.response?.status === 429; // Rate limit
      }
    });

    console.log(`[Cortensor SDK] Initialized client for ${CONFIG.BaseUrl}`);
  }

  // --- Router Endpoints ---

  async getInfo(): Promise<RouterInfo> {
    const res = await this.client.get<RouterInfo>('/info');
    return res.data;
  }

  async getHealth(): Promise<boolean> {
    try {
      await this.client.get('/status');
      return true;
    } catch {
      return false;
    }
  }

  async getMiners(): Promise<Miner[]> {
    const res = await this.client.get<Miner[]>('/miners');
    return res.data;
  }

  // --- Session Management ---

  async createSession(model: string = 'llama-3-8b', providers: number = 3): Promise<Session> {
    const res = await this.client.post<Session>('/sessions', {
      model,
      providers,
      task_type: 'text-generation',
    });
    return res.data;
  }

  async getSession(sessionId: string): Promise<Session> {
    const res = await this.client.get<Session>(`/sessions/${sessionId}`);
    return res.data;
  }

  // --- Inference ---

  async runInference(sessionId: string, prompt: string): Promise<ValidatorResult> {
    const startTime = Date.now();
    try {
      const res = await this.client.post<InferenceResponse>(`/sessions/${sessionId}/infer`, {
        prompt,
        stream: false,
        parameters: {
          temperature: 0.7,
          max_tokens: 100
        }
      });

      return {
        session_id: sessionId,
        output: res.data.output,
        latency_ms: res.data.metrics?.latency_ms || (Date.now() - startTime),
        success: true,
      };
    } catch (error) {
      this.handleError(error);
      return {
        session_id: sessionId,
        output: '',
        latency_ms: Date.now() - startTime,
        success: false,
      };
    }
  }

  private handleError(error: unknown) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const message = error.response?.data?.error || error.message;
      console.error(`[Cortensor SDK] API Error ${status}: ${message}`);
    } else {
      console.error('[Cortensor SDK] Unknown error:', error);
    }
  }
}

// --- Mock Implementation (Fallback) ---

import { runInference as runPhysicsInference, runRedundantInference as runPhysicsRedundantInference } from './local-llm-validator.js';

// Singleton instance
let sdkClient: CortensorClient | null = null;

export async function runInference(prompt: string): Promise<ValidatorResult> {
  // 1. Try Real SDK client (Hits local router OR production router)
  if (!CONFIG.UseMock && !CONFIG.SimulateFailure) {
    try {
      if (!sdkClient) sdkClient = new CortensorClient();
      console.log(`[Cortensor SDK] Routing inference to ${CONFIG.BaseUrl}`);
      const session = await sdkClient.createSession('llama-3-8b', 1);
      const result = await sdkClient.runInference(session.id, prompt);
      return { ...result, validation_source: 'sdk' };
    } catch (error) {
      console.warn('[Cortensor] Real API failed, falling back to local validators');
    }
  }
  
  // 2. Fallback to Physics-based Local Validator
  const result = await runPhysicsInference(prompt);
  return { ...result, validation_source: 'edge' };
}

export async function runRedundantInference(prompt: string, redundancy: number = 3): Promise<ValidatorResult[]> {
  // 1. Try Real SDK client
  if (!CONFIG.UseMock && !CONFIG.SimulateFailure) {
    try {
      if (!sdkClient) sdkClient = new CortensorClient();
      console.log(`[Cortensor SDK] Running redundant inference (${redundancy} nodes) via ${CONFIG.BaseUrl}`);
      
      // Parallel session creation for speed
      const sessions = await Promise.all(
        Array.from({ length: redundancy }, () => sdkClient!.createSession('llama-3-8b', 1))
      );
      
      const results = await Promise.all(
        sessions.map(s => sdkClient!.runInference(s.id, prompt))
      );

      return results.map(r => ({ ...r, validation_source: 'sdk' }));
    } catch (error) {
       console.warn('[Cortensor] Real API failed, falling back to local validators');
    }
  }
  
  // 2. Fallback to Physics-based Local Validator
  const results = await runPhysicsRedundantInference(prompt, redundancy);
  return results.map(r => ({ ...r, validation_source: 'edge' }));
}
