'use client';

import { useState } from 'react';
import { AtSignIcon } from 'lucide-react';
import { api } from '@/lib/trpc/client';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandInput,
  CommandList,
  CommandItem,
  CommandEmpty,
} from '@/components/ui/command';

/* ─── Types ────────────────────────────────────────────────────────────────── */

interface MentionPickerProps {
  productionId: string;
  onSelect: (displayName: string) => void;
}

/* ─── Main Component ───────────────────────────────────────────────────────── */

export function MentionPicker({ productionId, onSelect }: MentionPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const { data: members, isLoading } = api.user.search.useQuery(
    { query: search || 'a' },
    { enabled: open },
  );

  const handleSelect = (displayName: string) => {
    onSelect(displayName);
    setOpen(false);
    setSearch('');
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label="Mention a member"
        render={
          <Button
            variant="ghost"
            size="icon"
            className="min-h-[44px] min-w-[44px] shrink-0"
          />
        }
      >
        <AtSignIcon className="h-4 w-4" aria-hidden="true" />
      </PopoverTrigger>

      <PopoverContent side="top" align="end" className="w-64 p-0">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Search members…"
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            <CommandEmpty>
              {isLoading ? 'Searching…' : 'No members found.'}
            </CommandEmpty>
            {(members ?? []).map((member) => (
              <CommandItem
                key={member.id}
                value={member.displayName}
                onSelect={() => handleSelect(member.displayName)}
                className="min-h-[44px]"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent-blue)] text-[10px] font-medium text-white"
                    aria-hidden="true"
                  >
                    {member.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={member.avatarUrl}
                        alt=""
                        className="h-full w-full rounded-full object-cover"
                      />
                    ) : (
                      member.displayName[0]?.toUpperCase() ?? '?'
                    )}
                  </div>
                  <span className="text-sm text-[var(--text-primary)]">
                    {member.displayName}
                  </span>
                </div>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
