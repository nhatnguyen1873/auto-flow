import {
  resolveTemplate,
  resolveTemplatesInObject
} from '@/features/workflows/template';
import type {
  NodeExecutionContext,
  NodeExecutionResult
} from '@/features/workflows/node-handlers';

/**
 * Handler for GOOGLE_FORM_TRIGGER nodes.
 *
 * Surfaces the incoming webhook payload under the configured variable name
 * so downstream nodes can reference fields like {{formResponse.email}}.
 */
export const googleFormTriggerHandler = async ({
  data
}: NodeExecutionContext): Promise<NodeExecutionResult> => {
  const variableName = (data.variableName as string) || 'formResponse';
  const webhookPayload = (data.webhookPayload as Record<string, unknown>) ?? {};

  return {
    output: { [variableName]: webhookPayload }
  };
};

/**
 * Handler for STRIPE_TRIGGER nodes.
 *
 * Surfaces the Stripe event payload under the configured variable name.
 * When eventTypes is not "*", validates that the incoming event type
 * matches the allowed list — acting as a filter gate.
 */
export const stripeTriggerHandler = async ({
  data
}: NodeExecutionContext): Promise<NodeExecutionResult> => {
  const variableName = (data.variableName as string) || 'stripeEvent';
  const eventTypes = (data.eventTypes as string) || '*';
  const webhookPayload = (data.webhookPayload as Record<string, unknown>) ?? {};

  // Filter: reject events whose type is not in the allowed list
  if (eventTypes !== '*') {
    const allowedTypes = eventTypes
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const incomingType = webhookPayload.type as string | undefined;

    if (incomingType && !allowedTypes.includes(incomingType)) {
      throw new Error(
        `Stripe event type "${incomingType}" is not in the allowed list: ${allowedTypes.join(', ')}`
      );
    }
  }

  return {
    output: { [variableName]: webhookPayload }
  };
};

/**
 * Handler for DISCORD nodes.
 *
 * Sends a message to a Discord channel via its webhook URL.
 * Resolves Handlebars templates in message content, username, and avatar URL.
 */
export const discordHandler = async ({
  data,
  context
}: NodeExecutionContext): Promise<NodeExecutionResult> => {
  const resolvedData = resolveTemplatesInObject(data, context);

  const webhookUrl = resolvedData.webhookUrl as string | undefined;
  const content = resolvedData.content as string | undefined;
  const username = resolvedData.username as string | undefined;
  const avatarUrl = resolvedData.avatarUrl as string | undefined;
  const variableName =
    (resolvedData.variableName as string) || 'discordResponse';

  if (!webhookUrl) {
    throw new Error(
      'Discord node is missing a webhook URL. Please configure one in the node settings.'
    );
  }
  if (!content) {
    throw new Error(
      'Discord node is missing message content. Please configure a message.'
    );
  }

  const resolvedContent = resolveTemplate(content, context);

  const payload: Record<string, unknown> = { content: resolvedContent };
  if (username) payload.username = username;
  if (avatarUrl) payload.avatar_url = avatarUrl;

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `Discord webhook failed with status ${response.status}: ${errorBody}`
    );
  }

  return {
    output: {
      [variableName]: {
        success: true,
        statusCode: response.status
      }
    }
  };
};

/**
 * Handler for SLACK nodes.
 *
 * Sends a message to a Slack channel via its incoming webhook URL.
 * Resolves Handlebars templates in message content and username.
 */
export const slackHandler = async ({
  data,
  context
}: NodeExecutionContext): Promise<NodeExecutionResult> => {
  const resolvedData = resolveTemplatesInObject(data, context);

  const webhookUrl = resolvedData.webhookUrl as string | undefined;
  const content = resolvedData.content as string | undefined;
  const username = resolvedData.username as string | undefined;
  const iconEmoji = resolvedData.iconEmoji as string | undefined;
  const variableName = (resolvedData.variableName as string) || 'slackResponse';

  if (!webhookUrl) {
    throw new Error(
      'Slack node is missing a webhook URL. Please configure one in the node settings.'
    );
  }
  if (!content) {
    throw new Error(
      'Slack node is missing message content. Please configure a message.'
    );
  }

  const resolvedContent = resolveTemplate(content, context);

  const payload: Record<string, unknown> = { text: resolvedContent };
  if (username) payload.username = username;
  if (iconEmoji) payload.icon_emoji = iconEmoji;

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `Slack webhook failed with status ${response.status}: ${errorBody}`
    );
  }

  return {
    output: {
      [variableName]: {
        success: true,
        statusCode: response.status
      }
    }
  };
};
