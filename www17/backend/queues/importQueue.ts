import { getServerConfig } from '../config/env';
import {
  executeFeedImportPipeline,
  type FeedImportReport,
  type RunFeedImportInput
} from '../workers/feedImportWorker';

export interface QueuedImportJob {
  jobId: string;
  feedSourceId: string;
  attemptsMade: number;
  maxAttempts: number;
  status: 'COMPLETED' | 'FAILED_RETRIES_EXHAUSTED';
  report?: FeedImportReport;
  lastError?: string;
  queueBackend: 'bullmq-redis-configured' | 'in-process-backoff-queue';
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Executes import jobs with exponential backoff & retry semantics compatible with BullMQ workers.
export async function enqueueAndProcessImportJob(
  payload: RunFeedImportInput,
  { maxAttempts = 3, baseBackoffMs = 250 }: { maxAttempts?: number; baseBackoffMs?: number } = {}
): Promise<QueuedImportJob> {
  const cfg = getServerConfig();
  const jobId = `job-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const queueBackend = cfg.redisUrl ? 'bullmq-redis-configured' : 'in-process-backoff-queue';

  let lastError = '';
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const report = await executeFeedImportPipeline(payload);
      return {
        jobId,
        feedSourceId: payload.feedSourceId,
        attemptsMade: attempt,
        maxAttempts,
        status: 'COMPLETED',
        report,
        queueBackend
      };
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      if (attempt < maxAttempts) {
        const delayMs = baseBackoffMs * 2 ** (attempt - 1);
        await sleep(delayMs);
      }
    }
  }

  return {
    jobId,
    feedSourceId: payload.feedSourceId,
    attemptsMade: maxAttempts,
    maxAttempts,
    status: 'FAILED_RETRIES_EXHAUSTED',
    lastError,
    queueBackend
  };
}
