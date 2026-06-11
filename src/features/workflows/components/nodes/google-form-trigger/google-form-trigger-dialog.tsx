'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { ClipboardList, Copy, Check, FileCode } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { envClient } from '@/lib/env-client';

const getAppsScriptCode = (webhookUrl: string) => `/**
 * Google Apps Script to forward submissions to AutoFlow.
 * Paste this into Extensions > Apps Script in your Google Form editor.
 */
function onFormSubmit(e) {
  var response = e.response;
  var itemResponses = response.getItemResponses();
  var payload = {
    _timestamp: response.getTimestamp() ? response.getTimestamp().toISOString() : new Date().toISOString(),
    _email: response.getRespondentEmail() || ""
  };
  
  // Map form responses using question titles as keys
  for (var i = 0; i < itemResponses.length; i++) {
    var itemResponse = itemResponses[i];
    var title = itemResponse.getItem().getTitle();
    var value = itemResponse.getResponse();
    if (payload[title] !== undefined) {
      var count = 1;
      while (payload[title + "_" + count] !== undefined) {
        count++;
      }
      payload[title + "_" + count] = value;
    } else {
      payload[title] = value;
    }
  }
  
  var options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };
  
  var webhookUrl = "${webhookUrl}";
  
  try {
    var res = UrlFetchApp.fetch(webhookUrl, options);
    Logger.log("Response: " + res.getContentText());
  } catch (err) {
    Logger.log("Error sending webhook: " + err.toString());
  }
}`;

interface GoogleFormTriggerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nodeId: string;
}

export function GoogleFormTriggerDialog({
  open,
  onOpenChange,
  nodeId
}: GoogleFormTriggerDialogProps) {
  const params = useParams<{ workflowId: string }>();
  const workflowId = params?.workflowId ?? 'unknown';

  const webhookUrl = `${envClient.NEXT_PUBLIC_APP_URL}/api/webhooks/google-form?workflowId=${workflowId}&nodeId=${nodeId}`;

  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  const appsScriptCode = useMemo(
    () => getAppsScriptCode(webhookUrl),
    [webhookUrl]
  );

  useEffect(() => {
    if (!copiedUrl) return;
    const timer = setTimeout(() => setCopiedUrl(false), 2000);
    return () => clearTimeout(timer);
  }, [copiedUrl]);

  useEffect(() => {
    if (!copiedScript) return;
    const timer = setTimeout(() => setCopiedScript(false), 2000);
    return () => clearTimeout(timer);
  }, [copiedScript]);

  const handleCopyUrl = useCallback(() => {
    navigator.clipboard.writeText(webhookUrl);
    setCopiedUrl(true);
  }, [webhookUrl]);

  const handleCopyScript = useCallback(() => {
    navigator.clipboard.writeText(appsScriptCode);
    setCopiedScript(true);
  }, [appsScriptCode]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-2xl'>
        <DialogHeader>
          <div className='flex items-center gap-3'>
            <div className='rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-2.5 text-emerald-500 shadow-2xs'>
              <ClipboardList className='h-5 w-5' />
            </div>
            <div className='flex flex-col gap-0.5'>
              <DialogTitle className='text-lg font-semibold tracking-tight'>
                Google Form Trigger Settings
              </DialogTitle>
              <DialogDescription className='text-muted-foreground text-xs'>
                Automatically trigger workflows on new form responses.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className='-mx-6 max-h-[50vh] overflow-y-auto px-6 py-1'>
          <div className='flex flex-col gap-6 py-4'>
            {/* Webhook Configuration Section */}
            <div className='flex flex-col gap-2'>
              <h4 className='text-foreground text-xs font-semibold tracking-wider uppercase'>
                Webhook URL
              </h4>
              <p className='text-muted-foreground text-[11px] leading-snug'>
                This is the unique URL where your Google Form will forward
                submission payloads.
              </p>
              <div className='flex items-center gap-2'>
                <Input
                  readOnly
                  value={webhookUrl}
                  className='font-mono text-xs select-all'
                />
                <Button
                  type='button'
                  variant='outline'
                  size='icon'
                  onClick={handleCopyUrl}
                  aria-label='Copy Webhook URL'
                >
                  {copiedUrl ? (
                    <Check className='h-4 w-4 scale-110 text-emerald-500 transition-transform duration-200' />
                  ) : (
                    <Copy className='h-4 w-4' />
                  )}
                </Button>
              </div>
            </div>

            {/* Setup Guide */}
            <div className='flex flex-col gap-3'>
              <h4 className='text-foreground text-xs font-semibold tracking-wider uppercase'>
                Setup Instructions
              </h4>
              <div className='flex flex-col gap-2.5'>
                <div className='bg-muted/10 flex gap-3 rounded-xl border p-3.5 text-xs'>
                  <span className='flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-[10px] font-bold text-emerald-600 dark:text-emerald-400'>
                    1
                  </span>
                  <p className='text-muted-foreground leading-relaxed'>
                    Open your Google Form. Click the three dots menu at the
                    top-right and select{' '}
                    <strong className='text-foreground'>
                      Extensions &gt; Apps Script
                    </strong>
                    .
                  </p>
                </div>

                <div className='bg-muted/10 flex gap-3 rounded-xl border p-3.5 text-xs'>
                  <span className='flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-[10px] font-bold text-emerald-600 dark:text-emerald-400'>
                    2
                  </span>
                  <div className='text-muted-foreground flex min-w-0 flex-1 flex-col gap-2 leading-relaxed'>
                    <span>
                      Replace all default script code with the{' '}
                      <strong className='text-foreground'>
                        Google Apps Script template
                      </strong>{' '}
                      below:
                    </span>
                    <div className='border-border/80 w-full max-w-full overflow-hidden rounded-xl border bg-zinc-950 dark:bg-black/40'>
                      <div className='flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-3.5 py-1.5 font-mono text-[10px] text-zinc-400'>
                        <div className='flex items-center gap-1.5'>
                          <FileCode className='h-3 w-3 text-emerald-500' />
                          <span>code.gs</span>
                        </div>
                        <Button
                          type='button'
                          variant='ghost'
                          size='sm'
                          onClick={handleCopyScript}
                          className='h-6 gap-1 px-2 text-[10px] text-zinc-400 hover:text-white'
                        >
                          {copiedScript ? (
                            <>
                              <Check className='h-3 w-3 text-emerald-500' />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className='h-3 w-3' />
                              <span>Copy script</span>
                            </>
                          )}
                        </Button>
                      </div>
                      <pre className='max-h-40 overflow-auto p-3 font-mono text-[10px] leading-normal text-zinc-300'>
                        {appsScriptCode}
                      </pre>
                    </div>
                  </div>
                </div>

                <div className='bg-muted/10 flex gap-3 rounded-xl border p-3.5 text-xs'>
                  <span className='flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-[10px] font-bold text-emerald-600 dark:text-emerald-400'>
                    3
                  </span>
                  <p className='text-muted-foreground leading-relaxed'>
                    Click the{' '}
                    <strong className='text-foreground'>Save project</strong>{' '}
                    icon (floppy disk) at the top of the editor.
                  </p>
                </div>

                <div className='bg-muted/10 flex gap-3 rounded-xl border p-3.5 text-xs'>
                  <span className='flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-[10px] font-bold text-emerald-600 dark:text-emerald-400'>
                    4
                  </span>
                  <p className='text-muted-foreground leading-relaxed'>
                    Go to <strong className='text-foreground'>Triggers</strong>{' '}
                    (alarm clock icon in the left sidebar), then click{' '}
                    <strong className='text-foreground'>Add Trigger</strong>.
                    Configure:
                    <span className='mt-1 flex flex-col gap-0.5 border-l-2 border-emerald-500/30 pl-2 text-[11px]'>
                      <span>
                        • Choose function:{' '}
                        <code className='bg-muted rounded px-1 py-0.5 font-mono'>
                          onFormSubmit
                        </code>
                      </span>
                      <span>
                        • Event source:{' '}
                        <code className='bg-muted rounded px-1 py-0.5 font-mono'>
                          From form
                        </code>
                      </span>
                      <span>
                        • Event type:{' '}
                        <code className='bg-muted rounded px-1 py-0.5 font-mono'>
                          On form submit
                        </code>
                      </span>
                    </span>
                  </p>
                </div>

                <div className='bg-muted/10 flex gap-3 rounded-xl border p-3.5 text-xs'>
                  <span className='flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-[10px] font-bold text-emerald-600 dark:text-emerald-400'>
                    5
                  </span>
                  <p className='text-muted-foreground leading-relaxed'>
                    Click <strong className='text-foreground'>Save</strong> and
                    complete any OAuth authorization screens when requested by
                    Google.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            type='button'
            onClick={() => onOpenChange(false)}
            className='w-full sm:w-auto'
          >
            Close Settings
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
