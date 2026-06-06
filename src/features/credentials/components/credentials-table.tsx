'use client';

import { useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { KeyRound } from 'lucide-react';
import { useTRPC } from '@/trpc/client';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { UpdateCredentialDialog } from '@/features/credentials/components/update-credential-dialog';
import { DeleteCredentialDialog } from '@/features/credentials/components/delete-credential-dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { CredentialsItemDropdown } from '@/features/credentials/components/credentials-item-dropdown';
import { DateTooltip } from '@/features/workflows/components/date-tooltip';
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia
} from '@/components/ui/empty';
import { useCredentialSearchParams } from '@/features/credentials/hooks/use-credential-search-params';
import { CredentialType } from '@/generated/prisma/enums';

export function CredentialsTableSkeleton() {
  return (
    <div className='border-border/40 bg-card/40 animate-pulse overflow-hidden rounded-2xl border backdrop-blur-[1px]'>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <Skeleton className='h-4 w-12 animate-none' />
            </TableHead>
            <TableHead>
              <Skeleton className='h-4 w-16 animate-none' />
            </TableHead>
            <TableHead>
              <Skeleton className='h-4 w-16' />
            </TableHead>
            <TableHead>
              <Skeleton className='h-4 w-16' />
            </TableHead>
            <TableHead className='w-[80px]'></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 5 }).map((_, i) => (
            <TableRow key={i}>
              <TableCell>
                <div className='flex items-center gap-3'>
                  <Skeleton className='size-9 animate-none animate-pulse' />
                  <Skeleton className='h-4 w-44 animate-none animate-pulse' />
                </div>
              </TableCell>
              <TableCell>
                <Skeleton className='h-5 w-20 animate-none animate-pulse' />
              </TableCell>
              <TableCell>
                <Skeleton className='h-4 w-20' />
              </TableCell>
              <TableCell>
                <Skeleton className='h-4 w-20' />
              </TableCell>
              <TableCell className='text-right'>
                <Skeleton className='ml-auto size-8 animate-none animate-pulse' />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function CredentialsTable() {
  const [params, setParams] = useCredentialSearchParams();
  const onClearSearch = () => setParams({ search: '', page: 1 });
  const trpc = useTRPC();

  const { data } = useSuspenseQuery(
    trpc.credential.getMany.queryOptions({
      page: params.page,
      size: params.size,
      search: params.search || undefined
    })
  );

  const [editId, setEditId] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState('');
  const [deleteName, setDeleteName] = useState('');

  if (data.items.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant='icon'>
            <KeyRound className='text-muted-foreground/80 size-5' />
          </EmptyMedia>
          <EmptyTitle>No credentials found</EmptyTitle>
          <EmptyDescription>
            {params.search
              ? `No credentials matched the search term "${params.search}".`
              : 'No credentials have been configured yet.'}
          </EmptyDescription>
        </EmptyHeader>
        {params.search && (
          <EmptyContent>
            <Button variant='outline' onClick={onClearSearch}>
              Clear Search
            </Button>
          </EmptyContent>
        )}
      </Empty>
    );
  }

  const getTypeBadgeStyles = (type: CredentialType) => {
    switch (type) {
      case CredentialType.OPENAI:
        return 'border-emerald-500/25 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 dark:border-emerald-500/20';
      case CredentialType.ANTHROPIC:
        return 'border-amber-500/25 bg-amber-500/5 text-amber-600 dark:text-amber-400 dark:border-amber-500/20';
      case CredentialType.GEMINI:
        return 'border-sky-500/25 bg-sky-500/5 text-sky-600 dark:text-sky-400 dark:border-sky-500/20';
      default:
        return '';
    }
  };

  return (
    <div className='border-border/40 bg-card/40 overflow-hidden rounded-2xl border shadow-xs backdrop-blur-[1px]'>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Provider</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Updated</TableHead>
            <TableHead className='w-[80px]'></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.items.map((credential) => (
            <TableRow key={credential.id} className='group'>
              <TableCell>
                <div className='flex items-center gap-3'>
                  <div className='bg-primary/5 text-primary border-primary/10 shadow-3xs group-hover:bg-primary/10 flex size-9 shrink-0 items-center justify-center rounded-xl border transition-colors'>
                    <KeyRound className='size-4' />
                  </div>
                  <span className='max-w-[200px] truncate font-medium sm:max-w-[320px]'>
                    {credential.name}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <Badge
                  variant='outline'
                  className={getTypeBadgeStyles(credential.type)}
                >
                  {credential.type}
                </Badge>
              </TableCell>
              <TableCell>
                <DateTooltip date={credential.createdAt} />
              </TableCell>
              <TableCell>
                <DateTooltip date={credential.updatedAt} />
              </TableCell>
              <TableCell className='text-right'>
                <CredentialsItemDropdown
                  credential={credential}
                  onEdit={(id) => setEditId(id)}
                  onDelete={(id, name) => {
                    setDeleteId(id);
                    setDeleteName(name);
                    setDeleteOpen(true);
                  }}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Edit/Update Dialog */}
      <UpdateCredentialDialog
        open={editId !== null}
        onOpenChange={(open) => {
          if (!open) setEditId(null);
        }}
        credentialId={editId || ''}
      />

      {/* Delete Dialog */}
      <DeleteCredentialDialog
        open={deleteOpen}
        onOpenChange={(open) => {
          setDeleteOpen(open);
          if (!open) {
            setDeleteId('');
            setDeleteName('');
          }
        }}
        credentialId={deleteId}
        credentialName={deleteName}
      />
    </div>
  );
}
