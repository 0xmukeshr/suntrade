/**
 * Proof of Inference (PoI) Engine
 * Computes agreement score across multiple validators
 */

import type { ValidatorResult, PoIResult } from '../types/receipt.js';

/**
 * Compute PoI - measures agreement between validator outputs
 * 
 * For MVP: Uses JSON structure comparison
 * Stretch: Use embedding similarity (sentence transformers)
 */
export function computePoI(results: ValidatorResult[]): PoIResult {
  const successfulResults = results.filter(r => r.success && r.output);
  
  if (successfulResults.length === 0) {
    return {
      redundant_inference: results.length > 1,
      agreement_score: 0,
      matching_count: 0,
      total_count: results.length,
    };
  }
  
  // Parse outputs and compare forecast values
  const forecasts = successfulResults.map(r => {
    try {
      return JSON.parse(r.output);
    } catch {
      return null;
    }
  }).filter(f => f !== null);
  
  if (forecasts.length < 2) {
    return {
      redundant_inference: results.length > 1,
      agreement_score: forecasts.length > 0 ? 0.75 : 0,
      matching_count: forecasts.length,
      total_count: results.length,
    };
  }
  
  // Calculate agreement based on forecast similarity
  const agreementScore = calculateForecastAgreement(forecasts);
  
  return {
    redundant_inference: results.length > 1,
    agreement_score: Math.round(agreementScore * 100) / 100,
    matching_count: successfulResults.length,
    total_count: results.length,
  };
}

/**
 * Calculate agreement score between forecasts
 * Uses relative difference in kW values
 */
function calculateForecastAgreement(forecasts: any[]): number {
  if (forecasts.length < 2) return 1;
  
  const allKwValues: number[][] = forecasts.map(f => f.forecast_kw || [0, 0]);
  
  // Calculate variance across all forecasts
  let totalAgreement = 0;
  let comparisons = 0;
  
  for (let i = 0; i < allKwValues.length; i++) {
    for (let j = i + 1; j < allKwValues.length; j++) {
      const similarity = calculateArraySimilarity(allKwValues[i], allKwValues[j]);
      totalAgreement += similarity;
      comparisons++;
    }
  }
  
  return comparisons > 0 ? totalAgreement / comparisons : 0;
}

/**
 * Calculate similarity between two forecast arrays
 */
function calculateArraySimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  
  let totalSimilarity = 0;
  for (let i = 0; i < a.length; i++) {
    const max = Math.max(Math.abs(a[i]), Math.abs(b[i]), 1);
    const diff = Math.abs(a[i] - b[i]);
    const similarity = 1 - (diff / max);
    totalSimilarity += Math.max(0, similarity);
  }
  
  return totalSimilarity / a.length;
}
