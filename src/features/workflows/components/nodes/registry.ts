import { InitialNode } from '@/features/workflows/components/nodes/initial/initial-node';
import { ManualTriggerNode } from '@/features/workflows/components/nodes/manual-trigger/manual-trigger-node';
import { GoogleFormTriggerNode } from '@/features/workflows/components/nodes/google-form-trigger/google-form-trigger-node';
import { StripeTriggerNode } from '@/features/workflows/components/nodes/stripe-trigger/stripe-trigger-node';
import { HttpRequestNode } from '@/features/workflows/components/nodes/http-request/http-request-node';
import { AnthropicNode } from '@/features/workflows/components/nodes/anthropic/anthropic-node';
import { GeminiNode } from '@/features/workflows/components/nodes/gemini/gemini-node';
import { OpenaiNode } from '@/features/workflows/components/nodes/openai/openai-node';
import { DiscordNode } from '@/features/workflows/components/nodes/discord/discord-node';
import { SlackNode } from '@/features/workflows/components/nodes/slack/slack-node';
import type { NodeType } from '@/generated/prisma/enums';
import type { ComponentType } from 'react';
import type { NodeProps } from '@xyflow/react';

export const nodeTypes: Record<NodeType, ComponentType<NodeProps>> = {
  INITIAL: InitialNode,
  MANUAL_TRIGGER: ManualTriggerNode,
  GOOGLE_FORM_TRIGGER: GoogleFormTriggerNode,
  STRIPE_TRIGGER: StripeTriggerNode,
  HTTP_REQUEST: HttpRequestNode,
  ANTHROPIC: AnthropicNode,
  GEMINI: GeminiNode,
  OPENAI: OpenaiNode,
  DISCORD: DiscordNode,
  SLACK: SlackNode
};
