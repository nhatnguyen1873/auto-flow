'use client';

import { useForm } from '@tanstack/react-form';
import { z } from 'zod';
import { useReactFlow } from '@xyflow/react';
import { toast } from 'sonner';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Field,
  FieldLabel,
  FieldError,
  FieldContent
} from '@/components/ui/field';

const httpSchema = z.object({
  variableName: z
    .string()
    .min(1, 'Variable name is required')
    .regex(
      /^[a-zA-Z_][a-zA-Z0-9_]*$/,
      'Variable name must only contain letters, numbers, and underscores, and cannot start with a number.'
    ),
  endpoint: z
    .string()
    .min(1, 'Endpoint URL is required')
    .refine((val) => !/\s/.test(val), 'Endpoint URL must not contain spaces'),
  method: z.enum(['GET', 'POST', 'PUT', 'DELETE', 'PATCH']),
  body: z.string()
});

export type HttpRequestData = z.infer<typeof httpSchema>;

interface HttpRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nodeId: string;
  initialData?: Partial<HttpRequestData>;
}

export function HttpRequestDialog({
  open,
  onOpenChange,
  nodeId,
  initialData
}: HttpRequestDialogProps) {
  const { setNodes } = useReactFlow();

  const form = useForm({
    defaultValues: {
      variableName: initialData?.variableName ?? '',
      endpoint: initialData?.endpoint ?? '',
      method: initialData?.method ?? 'GET',
      body: initialData?.body ?? ''
    },
    validators: {
      onChange: httpSchema
    },
    onSubmit: async ({ value }) => {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === nodeId) {
            return {
              ...node,
              data: {
                ...node.data,
                variableName: value.variableName,
                endpoint: value.endpoint,
                method: value.method,
                body: value.body
              }
            };
          }
          return node;
        })
      );
      toast.success('HTTP Request configured successfully');
      onOpenChange(false);
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[85vh] flex-col gap-0 p-0 sm:max-w-2xl'>
        <DialogHeader className='p-6 pb-4'>
          <DialogTitle>Configure HTTP Request</DialogTitle>
          <DialogDescription>
            Specify the request details and how to store the response.
          </DialogDescription>
        </DialogHeader>

        <form
          className='flex min-h-0 flex-1 flex-col'
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
        >
          <div className='flex-1 overflow-y-auto px-6'>
            <div className='flex flex-col gap-5 py-2'>
              <form.Field name='variableName'>
                {(field) => {
                  const isInvalid = !!(
                    field.state.meta.isTouched && !field.state.meta.isValid
                  );
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={`${nodeId}-variable-name`}>
                        Variable Name
                      </FieldLabel>
                      <FieldContent>
                        <Input
                          id={`${nodeId}-variable-name`}
                          placeholder='e.g., apiResponse'
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                        />
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </FieldContent>
                    </Field>
                  );
                }}
              </form.Field>

              <form.Field name='endpoint'>
                {(field) => {
                  const isInvalid = !!(
                    field.state.meta.isTouched && !field.state.meta.isValid
                  );
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={`${nodeId}-endpoint`}>
                        Endpoint URL
                      </FieldLabel>
                      <FieldContent>
                        <Input
                          id={`${nodeId}-endpoint`}
                          placeholder='https://api.example.com/v1/data'
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                        />
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </FieldContent>
                    </Field>
                  );
                }}
              </form.Field>

              <form.Field name='method'>
                {(field) => {
                  const isInvalid = !!(
                    field.state.meta.isTouched && !field.state.meta.isValid
                  );
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={`${nodeId}-method`}>
                        HTTP Method
                      </FieldLabel>
                      <FieldContent>
                        <Select
                          name={field.name}
                          value={field.state.value}
                          onValueChange={(value) =>
                            field.handleChange(
                              value as HttpRequestData['method']
                            )
                          }
                        >
                          <SelectTrigger
                            id={`${nodeId}-method`}
                            aria-invalid={isInvalid}
                            className='w-35'
                          >
                            <SelectValue placeholder='Select' />
                          </SelectTrigger>
                          <SelectContent position='popper'>
                            <SelectGroup>
                              <SelectItem value='GET'>GET</SelectItem>
                              <SelectItem value='POST'>POST</SelectItem>
                              <SelectItem value='PUT'>PUT</SelectItem>
                              <SelectItem value='DELETE'>DELETE</SelectItem>
                              <SelectItem value='PATCH'>PATCH</SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </FieldContent>
                    </Field>
                  );
                }}
              </form.Field>

              <form.Field name='body'>
                {(field) => {
                  const isInvalid = !!(
                    field.state.meta.isTouched && !field.state.meta.isValid
                  );
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={`${nodeId}-body`}>
                        Request Body (JSON)
                      </FieldLabel>
                      <FieldContent>
                        <Textarea
                          id={`${nodeId}-body`}
                          placeholder='{"key": "value"}'
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                          className='min-h-24 font-mono'
                        />
                        {isInvalid && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </FieldContent>
                    </Field>
                  );
                }}
              </form.Field>
            </div>
          </div>

          <DialogFooter className='p-6 pt-4'>
            <Button
              type='button'
              variant='outline'
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <form.Subscribe
              selector={(state) => [state.canSubmit, state.isSubmitting]}
            >
              {([canSubmit, isSubmitting]) => (
                <Button type='submit' disabled={!canSubmit || isSubmitting}>
                  Save Settings
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
