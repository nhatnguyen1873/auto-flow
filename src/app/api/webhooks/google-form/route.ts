import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { inngest } from '@/inngest/client';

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
    const workflow = await db.workflow.findUnique({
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

    // Send the Inngest event to trigger workflow execution
    const { ids } = (await inngest.send({
      name: 'app/workflow.execute',
      data: {
        workflowId: workflow.id,
        userId: workflow.userId,
        triggerPayload: body
      }
    })) as unknown as { ids: string[] };

    const inngestEventId = ids[0];

    // Create an execution record
    const execution = await db.execution.create({
      data: {
        workflowId: workflow.id,
        status: 'RUNNING',
        inngestEventId
      }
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
