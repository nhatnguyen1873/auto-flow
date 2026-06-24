import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { triggerWorkflow } from '@/features/workflows/trigger';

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

    const body = await req.json();

    // Validate the workflow and node exist
    const workflow = await prisma.workflow.findUnique({
      where: { id: workflowId },
      include: {
        nodes: { where: { id: nodeId, type: 'GOOGLE_FORM_TRIGGER' } }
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
          error: 'Google Form Trigger node not found in this workflow'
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
    console.error('Error handling Google Form Webhook:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to process webhook'
      },
      { status: 500 }
    );
  }
}
