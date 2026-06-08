import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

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

    console.log('--- Google Form Webhook Received ---');
    console.log(`Workflow ID: ${workflowId}`);
    console.log(`Node ID: ${nodeId}`);
    console.log(`Fields received: ${Object.keys(body).join(', ')}`);
    console.log('-------------------------------------');

    return NextResponse.json({
      success: true,
      message: 'Webhook received successfully',
      receivedAt: new Date().toISOString(),
      workflowId,
      nodeId
    });
  } catch (error) {
    console.error('Error handling Google Form Webhook:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to process webhook'
      },
      { status: 400 }
    );
  }
}
