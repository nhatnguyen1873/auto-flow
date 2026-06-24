import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { triggerWorkflow } from '@/features/workflows/trigger';

import { env } from '@/lib/env';
import Stripe from 'stripe';

export async function POST(req: NextRequest) {
  try {
    const workflowId = req.nextUrl.searchParams.get('workflowId');
    const nodeId = req.nextUrl.searchParams.get('nodeId');

    if (!workflowId || !nodeId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing workflowId or nodeId parameter'
        },
        { status: 400 }
      );
    }

    let body: Record<string, unknown>;

    // Verify Stripe signature
    const signature = req.headers.get('stripe-signature');
    if (!signature) {
      return NextResponse.json(
        { success: false, error: 'Missing stripe-signature header' },
        { status: 401 }
      );
    }

    const rawBody = await req.text();
    // Constructing event doesn't require a valid API key, but client initialization requires a string
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '');

    try {
      const event = stripe.webhooks.constructEvent(
        rawBody,
        signature,
        env.STRIPE_WEBHOOK_SECRET
      );
      body = event as unknown as Record<string, unknown>;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid signature';
      return NextResponse.json(
        {
          success: false,
          error: `Webhook signature verification failed: ${msg}`
        },
        { status: 401 }
      );
    }

    // Validate the workflow and node exist
    const workflow = await prisma.workflow.findUnique({
      where: { id: workflowId },
      include: {
        nodes: { where: { id: nodeId, type: 'STRIPE_TRIGGER' } }
      }
    });

    if (!workflow) {
      return NextResponse.json(
        { success: false, error: 'Workflow not found' },
        { status: 404 }
      );
    }

    if (workflow.nodes.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Stripe Trigger node not found in this workflow'
        },
        { status: 404 }
      );
    }

    // Trigger the workflow execution
    const execution = await triggerWorkflow({
      workflowId: workflow.id,
      userId: workflow.userId,
      triggerPayload: body
    });

    return NextResponse.json({
      success: true,
      executionId: execution.id,
      receivedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error handling Stripe Webhook:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to process webhook'
      },
      { status: 500 }
    );
  }
}
