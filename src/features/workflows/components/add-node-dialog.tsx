'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import {
  Play,
  ClipboardList,
  CreditCard,
  Globe,
  Bot,
  Brain,
  Sparkles,
  MessageSquare,
  Hash
} from 'lucide-react';
import type { NodeType } from '@/generated/prisma/enums';

interface AddNodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (type: NodeType, name: string) => void;
  hasManualTrigger: boolean;
}

interface NodeTemplate {
  type: NodeType;
  category: 'trigger' | 'action';
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  accentColor: string;
}

const NODE_TEMPLATES: NodeTemplate[] = [
  {
    type: 'MANUAL_TRIGGER',
    category: 'trigger',
    name: 'Manual Trigger',
    description: 'Manually run this workflow at any time.',
    icon: Play,
    accentColor: 'border-emerald-500 bg-emerald-500/10 text-emerald-500'
  },
  {
    type: 'GOOGLE_FORM_TRIGGER',
    category: 'trigger',
    name: 'Google Form Trigger',
    description: 'Triggers when a new form response is submitted.',
    icon: ClipboardList,
    accentColor: 'border-emerald-500 bg-emerald-500/10 text-emerald-500'
  },
  {
    type: 'STRIPE_TRIGGER',
    category: 'trigger',
    name: 'Stripe Trigger',
    description: 'Triggers on selected Stripe webhooks/events.',
    icon: CreditCard,
    accentColor: 'border-emerald-500 bg-emerald-500/10 text-emerald-500'
  },
  {
    type: 'HTTP_REQUEST',
    category: 'action',
    name: 'HTTP Request',
    description: 'Send custom HTTP requests to any webhook or URL.',
    icon: Globe,
    accentColor: 'border-blue-500 bg-blue-500/10 text-blue-500'
  },
  {
    type: 'OPENAI',
    category: 'action',
    name: 'OpenAI GPT',
    description: 'Generate completion text using GPT models.',
    icon: Bot,
    accentColor: 'border-teal-500 bg-teal-500/10 text-teal-500'
  },
  {
    type: 'ANTHROPIC',
    category: 'action',
    name: 'Anthropic Claude',
    description: 'Run text prompts using Claude AI models.',
    icon: Brain,
    accentColor: 'border-orange-500 bg-orange-500/10 text-orange-500'
  },
  {
    type: 'GEMINI',
    category: 'action',
    name: 'Google Gemini',
    description: 'Generate context/responses using Gemini AI models.',
    icon: Sparkles,
    accentColor: 'border-indigo-500 bg-indigo-500/10 text-indigo-500'
  },
  {
    type: 'DISCORD',
    category: 'action',
    name: 'Discord Message',
    description: 'Post messages or alerts to a Discord channel.',
    icon: MessageSquare,
    accentColor: 'border-indigo-600 bg-indigo-600/10 text-indigo-600'
  },
  {
    type: 'SLACK',
    category: 'action',
    name: 'Slack Message',
    description: 'Send dynamic notifications to Slack channels.',
    icon: Hash,
    accentColor: 'border-rose-500 bg-rose-500/10 text-rose-500'
  }
];

export function AddNodeDialog({
  open,
  onOpenChange,
  onSubmit,
  hasManualTrigger
}: AddNodeDialogProps) {
  const [selectedType, setSelectedType] = useState<NodeType | null>(null);
  const [customName, setCustomName] = useState('');
  const [isCustomNameModified, setIsCustomNameModified] = useState(false);

  const handleSelect = (template: NodeTemplate) => {
    const isManualTriggerDisabled =
      template.type === 'MANUAL_TRIGGER' && hasManualTrigger;
    if (isManualTriggerDisabled) return;

    setSelectedType(template.type);
    if (!isCustomNameModified) {
      setCustomName(template.name);
    }
  };

  const handleAdd = () => {
    if (!selectedType) return;
    const finalName =
      customName.trim() ||
      NODE_TEMPLATES.find((t) => t.type === selectedType)?.name ||
      '';
    onSubmit(selectedType, finalName);
    onOpenChange(false);
  };

  const triggers = NODE_TEMPLATES.filter((t) => t.category === 'trigger');
  const actions = NODE_TEMPLATES.filter((t) => t.category === 'action');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[85vh] flex-col gap-0 p-0 sm:max-w-2xl'>
        <DialogHeader className='p-6 pb-4'>
          <DialogTitle>Add Node</DialogTitle>
          <DialogDescription>
            Select a node type to add to your automation workflow.
          </DialogDescription>
        </DialogHeader>

        <div className='flex-1 overflow-y-auto px-6'>
          <div className='flex flex-col gap-6 py-2'>
            {/* Node Name Field */}
            <div className='flex flex-col gap-2'>
              <Label htmlFor='add-node-name' className='text-xs font-semibold'>
                Node Name
              </Label>
              <Input
                id='add-node-name'
                placeholder='Enter node name (e.g., Slack Notification)'
                value={customName}
                onChange={(e) => {
                  setCustomName(e.target.value);
                  setIsCustomNameModified(true);
                }}
              />
            </div>

            {/* Triggers Section */}
            <div className='flex flex-col gap-3'>
              <h3 className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
                Triggers
              </h3>
              <div className='grid grid-cols-1 gap-3 sm:grid-cols-3'>
                {triggers.map((template) => {
                  const Icon = template.icon;
                  const isManualTriggerDisabled =
                    template.type === 'MANUAL_TRIGGER' && hasManualTrigger;
                  const isSelected = selectedType === template.type;

                  return (
                    <button
                      key={template.type}
                      type='button'
                      disabled={isManualTriggerDisabled}
                      onClick={() => handleSelect(template)}
                      className={cn(
                        'focus-visible:ring-ring flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition-all outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
                        isSelected
                          ? 'border-primary bg-muted/40 ring-primary shadow-sm ring-1'
                          : 'border-border bg-card hover:bg-muted/30 hover:border-muted-foreground/30',
                        isManualTriggerDisabled
                          ? 'hover:border-border cursor-not-allowed opacity-40 hover:bg-transparent'
                          : 'cursor-pointer'
                      )}
                    >
                      <div
                        className={cn(
                          'rounded-lg border p-1.5',
                          template.accentColor
                        )}
                      >
                        <Icon className='h-4.5 w-4.5' />
                      </div>
                      <div className='flex flex-col gap-0.5'>
                        <span className='text-foreground text-xs font-semibold'>
                          {template.name}
                        </span>
                        <span className='text-muted-foreground line-clamp-2 text-[11px] leading-normal'>
                          {template.description}
                        </span>
                        {isManualTriggerDisabled && (
                          <span className='text-destructive mt-1 text-[10px] font-medium'>
                            Limit reached (max 1)
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Actions Section */}
            <div className='flex flex-col gap-3'>
              <h3 className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
                Actions
              </h3>
              <div className='grid grid-cols-1 gap-3 sm:grid-cols-3'>
                {actions.map((template) => {
                  const Icon = template.icon;
                  const isSelected = selectedType === template.type;

                  return (
                    <button
                      key={template.type}
                      type='button'
                      onClick={() => handleSelect(template)}
                      className={cn(
                        'focus-visible:ring-ring flex cursor-pointer flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition-all outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
                        isSelected
                          ? 'border-primary bg-muted/40 ring-primary shadow-sm ring-1'
                          : 'border-border bg-card hover:bg-muted/30 hover:border-muted-foreground/30'
                      )}
                    >
                      <div
                        className={cn(
                          'rounded-lg border p-1.5',
                          template.accentColor
                        )}
                      >
                        <Icon className='h-4.5 w-4.5' />
                      </div>
                      <div className='flex flex-col gap-0.5'>
                        <span className='text-foreground text-xs font-semibold'>
                          {template.name}
                        </span>
                        <span className='text-muted-foreground line-clamp-2 text-[11px] leading-normal'>
                          {template.description}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className='gap-2 p-6 pt-4'>
          <Button
            type='button'
            variant='outline'
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type='button' disabled={!selectedType} onClick={handleAdd}>
            Add Node
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
