/**
 * Proof of Useful Work (PoUW) Engine
 * Computes trust score from agreement + deterministic checks
 */

import type { ValidatorResult, PoIResult, PoUWResult } from '../types/receipt.js';
import { isValidHash } from './hash.js';

interface DeterministicCheckResult {
  name: string;
  passed: boolean;
}

/**
 * Compute PoUW score
 * Formula: 0.7 * agreement_score + 0.3 * deterministic_score
 */
export function computePoUW(
  results: ValidatorResult[],
  poiResult: PoIResult,
  promptHash: string
): PoUWResult {
  const checks = runDeterministicChecks(results, promptHash);
  const passedChecks = checks.filter(c => c.passed);
  
  const deterministicScore = checks.length > 0 
    ? passedChecks.length / checks.length 
    : 0;
  
  // PoUW formula: weighted combination
  const pouwScore = (0.7 * poiResult.agreement_score) + (0.3 * deterministicScore);
  
  return {
    pouw_score: Math.round(pouwScore * 100) / 100,
    deterministic_checks: passedChecks.map(c => c.name),
    checks_passed: passedChecks.length,
    checks_total: checks.length,
  };
}

/**
 * Run deterministic validation checks
 */
function runDeterministicChecks(
  results: ValidatorResult[],
  promptHash: string
): DeterministicCheckResult[] {
  const checks: DeterministicCheckResult[] = [];
  
  // Check 1: Prompt hash is valid format
  checks.push({
    name: 'prompt_hash_valid',
    passed: isValidHash(promptHash),
  });
  
  // Check 2: At least one non-empty response
  const hasNonEmpty = results.some(r => r.success && r.output.length > 0);
  checks.push({
    name: 'non_empty_response',
    passed: hasNonEmpty,
  });
  
  // Check 3: All responses are valid JSON schema
  const schemaValid = results
    .filter(r => r.success && r.output)
    .every(r => isValidForecastSchema(r.output));
  checks.push({
    name: 'schema_valid',
    passed: schemaValid,
  });
  
  // Check 4: Latency under threshold (< 2000ms)
  const latencyOk = results.every(r => r.latency_ms < 2000);
  checks.push({
    name: 'latency_ok',
    passed: latencyOk,
  });
  
  // Check 5: Majority success (> 50%)
  const successRate = results.filter(r => r.success).length / results.length;
  checks.push({
    name: 'majority_success',
    passed: successRate > 0.5,
  });
  
  return checks;
}

/**
 * Validate forecast output schema
 */
function isValidForecastSchema(output: string): boolean {
  try {
    const parsed = JSON.parse(output);
    return (
      Array.isArray(parsed.forecast_kw) &&
      parsed.forecast_kw.length === 2 &&
      typeof parsed.confidence === 'number' &&
      parsed.confidence >= 0 &&
      parsed.confidence <= 1
    );
  } catch {
    return false;
  }
}
