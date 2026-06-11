'use client';

import { Play, Info } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface ManualTriggerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ManualTriggerDialog({
  open,
  onOpenChange
}: ManualTriggerDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader>
          <div className='flex items-center gap-3'>
            <div className='rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-2.5 text-emerald-500'>
              <Play className='h-5 w-5 fill-emerald-500/20' />
            </div>
            <div>
              <DialogTitle className='text-lg font-semibold'>
                Manual Trigger Settings
              </DialogTitle>
              <DialogDescription className='text-xs'>
                Information and execution context for manual workflows.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className='-mx-6 max-h-[50vh] overflow-y-auto px-6 py-1'>
          <div className='flex flex-col gap-6 py-4'>
            <div className='bg-muted/30 border-muted flex flex-col gap-2 rounded-2xl border p-4'>
              <h4 className='text-foreground flex items-center gap-2 text-xs font-semibold'>
                <Info className='h-4 w-4 text-emerald-500' />
                About Manual Trigger
              </h4>
              <p className='text-muted-foreground text-xs leading-relaxed'>
                This node allows you to trigger the workflow manually at any
                time. It does not require any additional configuration and will
                execute instantly when the workflow run is initiated.
              </p>
            </div>

            <div className='flex flex-col gap-3'>
              <h4 className='text-foreground text-xs font-semibold'>
                Provided Outputs
              </h4>
              <p className='text-muted-foreground text-[11px] leading-snug'>
                When this trigger executes, it provides the following context
                variables to subsequent nodes in the workflow:
              </p>

              <div className='divide-border bg-muted/20 border-border divide-y overflow-hidden rounded-xl border'>
                <div className='flex items-start justify-between p-3'>
                  <div className='flex flex-col gap-1'>
                    <div className='flex items-center gap-1.5'>
                      <span className='bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold'>
                        trigger.userId
                      </span>
                      <span className='text-muted-foreground text-[10px] font-medium'>
                        • String
                      </span>
                    </div>
                    <span className='text-muted-foreground text-[11px]'>
                      The ID of the user who manually triggered this workflow.
                    </span>
                  </div>
                </div>

                <div className='flex items-start justify-between p-3'>
                  <div className='flex flex-col gap-1'>
                    <div className='flex items-center gap-1.5'>
                      <span className='bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold'>
                        trigger.timestamp
                      </span>
                      <span className='text-muted-foreground text-[10px] font-medium'>
                        • String
                      </span>
                    </div>
                    <span className='text-muted-foreground text-[11px]'>
                      The ISO 8601 timestamp of when the execution was started.
                    </span>
                  </div>
                </div>

                <div className='flex items-start justify-between p-3'>
                  <div className='flex flex-col gap-1'>
                    <div className='flex items-center gap-1.5'>
                      <span className='bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold'>
                        trigger.mode
                      </span>
                      <span className='text-muted-foreground text-[10px] font-medium'>
                        • String
                      </span>
                    </div>
                    <span className='text-muted-foreground text-[11px]'>
                      The execution mode (e.g.,{' '}
                      <code className='font-mono text-[10px]'>
                        &quot;manual&quot;
                      </code>
                      ).
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button type='button' onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
