import 'server-only';

export interface ExecutionEvent {
  type:
    | 'node:start'
    | 'node:success'
    | 'node:error'
    | 'execution:complete'
    | 'execution:error';
  nodeId?: string;
  data?: Record<string, unknown>;
  error?: string;
}

type StreamController = ReadableStreamDefaultController<Uint8Array>;

const encoder = new TextEncoder();

/** Map of executionId → set of active SSE stream controllers */
const subscribers = new Map<string, Set<StreamController>>();

/**
 * Broadcast an event to all SSE subscribers of an execution.
 */
export function broadcast(executionId: string, event: ExecutionEvent): void {
  const controllers = subscribers.get(executionId);
  if (!controllers) return;

  const payload = `data: ${JSON.stringify(event)}\n\n`;
  const encoded = encoder.encode(payload);

  for (const controller of controllers) {
    try {
      controller.enqueue(encoded);
    } catch {
      // Controller already closed, remove it
      controllers.delete(controller);
    }
  }
}

/**
 * Create a ReadableStream for SSE subscription to an execution.
 */
export function subscribe(executionId: string): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      if (!subscribers.has(executionId)) {
        subscribers.set(executionId, new Set());
      }
      subscribers.get(executionId)!.add(controller);
    },
    cancel() {
      const controllers = subscribers.get(executionId);
      if (controllers) {
        // The cancel reason gives us the controller, but we need to find it
        // We'll clean up in the cleanup function instead
      }
    }
  });
}

/**
 * Create a subscription that includes its own cleanup function.
 * Returns the stream and a cleanup function to remove the controller.
 */
export function createSubscription(executionId: string): {
  stream: ReadableStream<Uint8Array>;
  cleanup: () => void;
} {
  let controllerRef: StreamController | null = null;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controllerRef = controller;
      if (!subscribers.has(executionId)) {
        subscribers.set(executionId, new Set());
      }
      subscribers.get(executionId)!.add(controller);
    }
  });

  const cleanup = () => {
    if (controllerRef) {
      const controllers = subscribers.get(executionId);
      if (controllers) {
        controllers.delete(controllerRef);
        if (controllers.size === 0) {
          subscribers.delete(executionId);
        }
      }
      try {
        controllerRef.close();
      } catch {
        // Already closed
      }
    }
  };

  return { stream, cleanup };
}

/**
 * Clean up all subscribers for an execution (called when execution completes).
 */
export function cleanupExecution(executionId: string): void {
  const controllers = subscribers.get(executionId);
  if (!controllers) return;

  for (const controller of controllers) {
    try {
      controller.close();
    } catch {
      // Already closed
    }
  }

  subscribers.delete(executionId);
}
