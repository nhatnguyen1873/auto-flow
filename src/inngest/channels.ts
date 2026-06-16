import { channel } from 'inngest/realtime';
import { z } from 'zod';

export const executionChannel = channel({
  name: (executionId: string) => `execution:${executionId}`,
  topics: {
    nodeStatus: {
      schema: z.object({
        status: z.enum(['start', 'success', 'error']),
        nodeId: z.string(),
        data: z.record(z.string(), z.unknown()).optional(),
        error: z.string().optional()
      })
    },
    status: {
      schema: z.object({
        status: z.enum(['complete', 'error']),
        data: z.record(z.string(), z.unknown()).optional(),
        error: z.string().optional()
      })
    }
  }
});
