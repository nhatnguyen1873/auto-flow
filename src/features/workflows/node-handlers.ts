import type { NodeType } from '@/generated/prisma/enums';
import {
  resolveTemplate,
  resolveTemplatesInObject
} from '@/features/workflows/template';
import {
  anthropicHandler,
  openaiHandler,
  geminiHandler
} from '@/features/workflows/ai-handlers';
import {
  googleFormTriggerHandler,
  stripeTriggerHandler,
  discordHandler,
  slackHandler
} from '@/features/workflows/integration-handlers';

export interface NodeExecutionContext {
  nodeId: string;
  nodeType: NodeType;
  data: Record<string, unknown>;
  context: Record<string, unknown>;
  userId: string;
}

export interface NodeExecutionResult {
  output: Record<string, unknown>;
}

type NodeHandler = (ctx: NodeExecutionContext) => Promise<NodeExecutionResult>;

const manualTriggerHandler: NodeHandler = async ({ userId }) => {
  return {
    output: {
      trigger: {
        userId,
        timestamp: new Date().toISOString(),
        mode: 'manual'
      }
    }
  };
};

const httpRequestHandler: NodeHandler = async ({ data, context }) => {
  const resolvedData = resolveTemplatesInObject(data, context);

  const endpoint = resolvedData.endpoint as string | undefined;
  const method = (resolvedData.method as string) || 'GET';
  const body = resolvedData.body as string | undefined;
  const variableName = resolvedData.variableName as string | undefined;

  if (!endpoint) {
    throw new Error('HTTP Request node is missing an endpoint URL.');
  }

  const fetchOptions: RequestInit = {
    method,
    headers: { 'Content-Type': 'application/json' }
  };

  if (body && method !== 'GET' && method !== 'HEAD') {
    // Resolve any remaining templates in the body string
    fetchOptions.body = resolveTemplate(body, context);
  }

  const response = await fetch(endpoint, fetchOptions);
  const responseText = await response.text();

  let responseData: unknown;
  try {
    responseData = JSON.parse(responseText);
  } catch {
    responseData = responseText;
  }

  const result: Record<string, unknown> = {
    statusCode: response.status,
    headers: Object.fromEntries(response.headers.entries()),
    data: responseData
  };

  // If a variable name is specified, nest the result under that key
  if (variableName) {
    return { output: { [variableName]: result } };
  }

  return { output: result };
};

const stubHandler: NodeHandler = async ({ nodeType }) => {
  return {
    output: {
      executed: true,
      type: nodeType,
      message: `Stub execution for ${nodeType}. Not yet implemented.`
    }
  };
};

const NODE_HANDLERS: Record<NodeType, NodeHandler> = {
  INITIAL: stubHandler,
  MANUAL_TRIGGER: manualTriggerHandler,
  HTTP_REQUEST: httpRequestHandler,
  GOOGLE_FORM_TRIGGER: googleFormTriggerHandler,
  STRIPE_TRIGGER: stripeTriggerHandler,
  ANTHROPIC: anthropicHandler,
  GEMINI: geminiHandler,
  OPENAI: openaiHandler,
  DISCORD: discordHandler,
  SLACK: slackHandler
};

export function getNodeHandler(type: NodeType): NodeHandler {
  return NODE_HANDLERS[type] ?? stubHandler;
}
