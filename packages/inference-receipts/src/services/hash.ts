/**
 * Hash Service
 * SHA-256 hashing for prompt_hash generation
 */

import { createHash } from 'crypto';

/**
 * Generate SHA-256 hash with 0x prefix
 */
export function hashPrompt(prompt: string): string {
  const hash = createHash('sha256').update(prompt).digest('hex');
  return `0x${hash}`;
}

/**
 * Validate hash format (0x + 64 hex chars)
 */
export function isValidHash(hash: string): boolean {
  return /^0x[a-f0-9]{64}$/i.test(hash);
}
