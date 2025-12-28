/**
 * Validate Route
 * POST /validate - Main endpoint for inference validation
 */

import { Router, Request, Response } from 'express';
import { runRedundantInference } from '../services/cortensor.js';
import { hashPrompt } from '../services/hash.js';
import { computePoI } from '../services/poi.js';
import { computePoUW } from '../services/pouw.js';
import { buildReceipt, storeReceiptOnIPFS } from '../services/receipt.js';
import type { ValidateRequest, ValidateResponse } from '../types/receipt.js';

const router = Router();

/**
 * POST /validate
 * Validate an inference request through multiple Cortensor validators
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const body = req.body as ValidateRequest;
    
    // Validate request
    if (!body.prompt || !body.task_type) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: prompt, task_type',
      } as ValidateResponse);
    }
    
    const redundancy = body.redundancy || 3;
    
    // Step 1: Hash the prompt (privacy - don't store raw prompt)
    const promptHash = hashPrompt(body.prompt);
    
    // Step 2: Run redundant inference via Cortensor
    console.log(`[Validate] Running ${redundancy} validator sessions...`);
    const results = await runRedundantInference(body.prompt, redundancy);
    console.log(`[Validate] Got ${results.length} results`);
    
    // Step 3: Compute PoI (Proof of Inference)
    const poiResult = computePoI(results);
    console.log(`[Validate] PoI agreement score: ${poiResult.agreement_score}`);
    
    // Step 4: Compute PoUW (Proof of Useful Work)
    const pouwResult = computePoUW(results, poiResult, promptHash);
    console.log(`[Validate] PoUW trust score: ${pouwResult.pouw_score}`);
    
    // Step 5: Build receipt
    const validationSource = results[0]?.validation_source || 'edge';
    
    const receipt = buildReceipt({
      promptHash,
      taskType: body.task_type,
      promptPreview: body.prompt,
      results,
      poiResult,
      pouwResult,
      validationSource,
    });
    
    // Step 6: Store on IPFS (REAL if credentials provided, else mock)
    try {
      receipt.ipfs_cid = await storeReceiptOnIPFS(receipt);
      console.log(`[Validate] Stored on IPFS: ${receipt.ipfs_cid}`);
    } catch (error) {
      console.error('[Validate] IPFS storage failed:', error);
      // Continue without IPFS CID if storage fails
    }
    
    return res.json({
      success: true,
      receipt,
    } as ValidateResponse);
    
  } catch (error) {
    console.error('[Validate] Error:', error);
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error',
    } as ValidateResponse);
  }
});

export default router;
