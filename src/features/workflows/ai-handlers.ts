import { generateText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { prisma } from '@/lib/prisma';
import { decrypt } from '@/features/credentials/utils/encryption';
import {
  resolveTemplate,
  resolveTemplatesInObject
} from '@/features/workflows/template';
import type {
  NodeExecutionContext,
  NodeExecutionResult
} from '@/features/workflows/node-handlers';

type AIProvider = 'OPENAI' | 'ANTHROPIC' | 'GEMINI';

/**
 * Create a language model instance for the given provider using the decrypted API key.
 */
function createModel(provider: AIProvider, apiKey: string, modelId: string) {
  switch (provider) {
    case 'OPENAI': {
      const openai = createOpenAI({ apiKey });
      return openai(modelId);
    }
    case 'ANTHROPIC': {
      const anthropic = createAnthropic({ apiKey });
      return anthropic(modelId);
    }
    case 'GEMINI': {
      const google = createGoogleGenerativeAI({ apiKey });
      return google(modelId);
    }
  }
}

/**
 * Shared execution logic for all AI node types.
 *
 * 1. Validates required fields from node data
 * 2. Fetches and decrypts the credential (API key)
 * 3. Resolves Handlebars templates in prompt/system instruction
 * 4. Calls `generateText()` via the Vercel AI SDK
 * 5. Optionally parses the response as JSON
 * 6. Returns output under the configured `variableName` key
 */
async function executeAINode(
  ctx: NodeExecutionContext,
  provider: AIProvider
): Promise<NodeExecutionResult> {
  const resolvedData = resolveTemplatesInObject(ctx.data, ctx.context);

  const credentialId = resolvedData.credentialId as string | undefined;
  const modelId = resolvedData.model as string | undefined;
  const prompt = resolvedData.prompt as string | undefined;
  const systemInstruction = resolvedData.systemInstruction as
    | string
    | undefined;
  const temperature = resolvedData.temperature as number | undefined;
  const maxOutputTokens = resolvedData.maxOutputTokens as number | undefined;
  const responseMimeType = resolvedData.responseMimeType as
    | 'text/plain'
    | 'application/json'
    | undefined;
  const variableName = resolvedData.variableName as string | undefined;

  // Validate required fields
  if (!credentialId) {
    throw new Error(
      `${provider} node is missing a credential. Please configure an API key.`
    );
  }
  if (!modelId) {
    throw new Error(`${provider} node is missing a model selection.`);
  }
  if (!prompt) {
    throw new Error(`${provider} node is missing a prompt.`);
  }

  // Fetch and decrypt the API key
  const credential = await prisma.credential.findUnique({
    where: { id: credentialId }
  });

  if (!credential) {
    throw new Error(
      `Credential not found for ${provider} node. It may have been deleted.`
    );
  }

  const apiKey = decrypt(credential.value);

  // Create the model instance
  const model = createModel(provider, apiKey, modelId);

  // Resolve templates in the prompt (already done via resolveTemplatesInObject,
  // but prompt may contain nested template references)
  const resolvedPrompt = resolveTemplate(prompt, ctx.context);
  const resolvedSystem = systemInstruction
    ? resolveTemplate(systemInstruction, ctx.context)
    : undefined;

  // Call the AI SDK
  const result = await generateText({
    model,
    prompt: resolvedPrompt,
    ...(resolvedSystem ? { system: resolvedSystem } : {}),
    ...(temperature !== undefined ? { temperature } : {}),
    ...(maxOutputTokens ? { maxOutputTokens } : {})
  });

  const responseText = result.text;

  // Parse response based on the configured MIME type
  let outputValue: unknown = responseText;

  if (responseMimeType === 'application/json') {
    try {
      outputValue = JSON.parse(responseText);
    } catch {
      // If JSON parsing fails, return the raw text
      outputValue = responseText;
    }
  }

  // Return output under the variable name key
  const outputKey = variableName || `${provider.toLowerCase()}Response`;

  return {
    output: { [outputKey]: outputValue }
  };
}

/**
 * Handler for ANTHROPIC nodes.
 */
export const anthropicHandler = async (
  ctx: NodeExecutionContext
): Promise<NodeExecutionResult> => {
  return executeAINode(ctx, 'ANTHROPIC');
};

/**
 * Handler for OPENAI nodes.
 */
export const openaiHandler = async (
  ctx: NodeExecutionContext
): Promise<NodeExecutionResult> => {
  return executeAINode(ctx, 'OPENAI');
};

/**
 * Handler for GEMINI nodes.
 */
export const geminiHandler = async (
  ctx: NodeExecutionContext
): Promise<NodeExecutionResult> => {
  return executeAINode(ctx, 'GEMINI');
};
