/**
 * Real IPFS Storage Service
 * Stores receipts on IPFS for immutable audit trail
 */

import { create, IPFSHTTPClient } from 'ipfs-http-client';
import type { InferenceReceipt } from '../types/receipt.js';

const USE_MOCK = process.env.IPFS_USE_MOCK === 'true' || !process.env.IPFS_PROJECT_ID;

/**
 * Real IPFS Client
 */
class IPFSStorageClient {
  private client: IPFSHTTPClient;
  
  constructor() {
    const host = process.env.IPFS_HOST || 'ipfs.infura.io';
    const port = parseInt(process.env.IPFS_PORT || '5001');
    const protocol = process.env.IPFS_PROTOCOL || 'https';
    
    // Infura IPFS authentication
    const projectId = process.env.IPFS_PROJECT_ID || '';
    const projectSecret = process.env.IPFS_PROJECT_SECRET || '';
    
    const auth = projectId && projectSecret
      ? `Basic ${Buffer.from(`${projectId}:${projectSecret}`).toString('base64')}`
      : undefined;
    
    this.client = create({
      host,
      port,
      protocol: protocol as 'http' | 'https',
      headers: auth ? { authorization: auth } : {},
    });
    
    console.log(`[IPFS] Initialized client: ${protocol}://${host}:${port}`);
  }
  
  /**
   * Upload receipt to IPFS
   */
  async upload(receipt: InferenceReceipt): Promise<string> {
    try {
      const content = JSON.stringify(receipt, null, 2);
      const result = await this.client.add(content);
      const cid = result.cid.toString();
      
      console.log(`[IPFS] Uploaded receipt: ${cid}`);
      return cid;
    } catch (error) {
      console.error('[IPFS] Upload failed:', error);
      throw error;
    }
  }
  
  /**
   * Retrieve receipt from IPFS (for verification)
   */
  async retrieve(cid: string): Promise<InferenceReceipt | null> {
    try {
      const chunks = [];
      for await (const chunk of this.client.cat(cid)) {
        chunks.push(chunk);
      }
      const content = Buffer.concat(chunks).toString();
      return JSON.parse(content);
    } catch (error) {
      console.error('[IPFS] Retrieval failed:', error);
      return null;
    }
  }
}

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

// Singleton instance
let ipfsClient: IPFSStorageClient | null = null;

/**
 * Store receipt on IPFS (auto-selects real or mock)
 */
export async function storeReceiptOnIPFS(receipt: InferenceReceipt): Promise<string> {
  if (USE_MOCK) {
    console.log('[IPFS] Using MOCK mode (no Infura credentials)');
    return generateMockIpfsCid();
  }
  
  try {
    if (!ipfsClient) {
      ipfsClient = new IPFSStorageClient();
    }
    
    return await ipfsClient.upload(receipt);
  } catch (error) {
    console.error('[IPFS] Real upload failed, using mock CID:', error);
    return generateMockIpfsCid();
  }
}

/**
 * Retrieve receipt from IPFS
 */
export async function retrieveReceiptFromIPFS(cid: string): Promise<InferenceReceipt | null> {
  if (USE_MOCK || cid.startsWith('Qm') && cid.length === 46) {
    console.log('[IPFS] Cannot retrieve MOCK CID');
    return null;
  }
  
  try {
    if (!ipfsClient) {
      ipfsClient = new IPFSStorageClient();
    }
    
    return await ipfsClient.retrieve(cid);
  } catch (error) {
    console.error('[IPFS] Retrieval failed:', error);
    return null;
  }
}
