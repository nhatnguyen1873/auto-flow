import { channel } from 'inngest/realtime';
import { z } from 'zod';

export const executionChannel = channel({
  name: (executionId: string) => `execution:${executionId}`,
  topics: {
    event: {
      schema: z.object({
        type: z.enum([
          'node:start',
          'node:success',
          'node:error',
          'execution:complete',
          'execution:error'
        ]),
        nodeId: z.string().optional(),
        data: z.record(z.string(), z.unknown()).optional(),
        error: z.string().optional()
      })
    }
  }
});
