/**
 * IPFS Storage Service (Mock Implementation)
 * Real IPFS integration disabled due to ESM compatibility issues
 */

import type { InferenceReceipt } from '../types/receipt.js';

/**
 * Generate mock IPFS CID (fallback)
 */
function generateMockIpfsCid(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const randomStr = Array.from({ length: 44 }, () => 
    chars[Math.floor(Math.random() * chars.length)]
  ).join('');
  const cid = `Qm${randomStr}`;
  console.log(`[IPFS] Generated MOCK CID: ${cid}`);
  return cid;
}

/**
 * Store receipt on IPFS (mock only for now)
 */
export async function storeReceiptOnIPFS(receipt: InferenceReceipt): Promise<string> {
  console.log('[IPFS] Using MOCK mode');
  return generateMockIpfsCid();
}

/**
 * Retrieve receipt from IPFS (not implemented)
 */
export async function retrieveReceiptFromIPFS(cid: string): Promise<InferenceReceipt | null> {
  console.log('[IPFS] Cannot retrieve MOCK CID');
  return null;
}
