import { describe, it, expect } from 'vitest';
import { computePoI } from './poi.js';
import { computePoUW } from './pouw.js';
import type { ValidatorResult } from '../types/receipt.js';

describe('Validation Engine', () => {
  const mockResults: ValidatorResult[] = [
    {
      session_id: 's1',
      output: JSON.stringify({ forecast_kw: [2.5, 2.1], confidence: 0.9 }),
      latency_ms: 500,
      success: true,
    },
    {
      session_id: 's2',
      output: JSON.stringify({ forecast_kw: [2.6, 2.2], confidence: 0.88 }),
      latency_ms: 550,
      success: true,
    },
    {
      session_id: 's3',
      output: JSON.stringify({ forecast_kw: [2.4, 2.0], confidence: 0.91 }),
      latency_ms: 480,
      success: true,
    }
  ];

  it('should compute a high PoI agreement score for similar results', () => {
    const poi = computePoI(mockResults);
    expect(poi.agreement_score).toBeGreaterThan(0.9);
    expect(poi.matching_count).toBe(3);
  });

  it('should compute a high PoUW trust score when PoI and checks pass', () => {
    const poi = computePoI(mockResults);
    const pouw = computePoUW(mockResults, poi, '0x00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff');
    expect(pouw.pouw_score).toBeGreaterThanOrEqual(0.9);
    expect(pouw.checks_passed).toBe(5);
  });

  it('should fail schema check for invalid JSON', () => {
    const badResults = [
      ...mockResults,
      {
        session_id: 's4',
        output: 'invalid json',
        latency_ms: 100,
        success: true,
      }
    ];
    const poi = computePoI(badResults);
    const pouw = computePoUW(badResults, poi, '0x00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff');
    expect(pouw.deterministic_checks).not.toContain('schema_valid');
  });
});
