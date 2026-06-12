import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { headers } from 'next/headers';
import { createSubscription } from '@/features/workflows/execution-stream';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ executionId: string }> }
) {
  const { executionId } = await params;

  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session?.user) {
    return new Response('Unauthorized', { status: 401 });
  }

  // Verify the execution exists and belongs to the user
  const execution = await db.execution.findUnique({
    where: { id: executionId },
    include: {
      workflow: {
        select: { userId: true }
      }
    }
  });

  if (!execution || execution.workflow.userId !== session.user.id) {
    return new Response('Not found', { status: 404 });
  }

  const { stream, cleanup } = createSubscription(executionId);

  // Set a timeout to clean up abandoned connections
  const timeoutId = setTimeout(
    () => {
      cleanup();
    },
    5 * 60 * 1000
  ); // 5 minutes

  const wrappedStream = stream.pipeThrough(
    new TransformStream({
      flush() {
        clearTimeout(timeoutId);
      }
    })
  );

  return new Response(wrappedStream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive'
    }
  });
}
