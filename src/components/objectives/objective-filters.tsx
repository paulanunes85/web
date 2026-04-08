'use client';

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { UserIcon, ArrowUpDownIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ObjectiveFiltersProps {
  status?: string;
  priority?: string;
  assigneeId?: string;
  sortDirection?: 'asc' | 'desc';
  onStatusChange: (status: string | undefined) => void;
  onPriorityChange: (priority: string | undefined) => void;
  onAssigneeToggle: (assignedToMe: boolean) => void;
  onSortChange?: (direction: 'asc' | 'desc') => void;
}

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
] as const;

const PRIORITY_OPTIONS = [
  { value: 'all', label: 'All priorities' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
] as const;

const SORT_OPTIONS = [
  { value: 'asc', label: 'Due date (asc)' },
  { value: 'desc', label: 'Due date (desc)' },
] as const;

export const ObjectiveFilters = ({
  status,
  priority,
  assigneeId,
  sortDirection,
  onStatusChange,
  onPriorityChange,
  onAssigneeToggle,
  onSortChange,
}: ObjectiveFiltersProps) => {
  const isAssignedToMe = !!assigneeId;

  return (
    <div
      className="flex flex-wrap items-center gap-3"
      role="toolbar"
      aria-label="Objective filters"
    >
      {/* ── Status filter (tabs) ── */}
      <Tabs
        value={status ?? 'all'}
        onValueChange={(val: string | null) =>
          onStatusChange(val === 'all' || val === null ? undefined : val)
        }
      >
        <TabsList aria-label="Filter by status">
          {STATUS_OPTIONS.map((opt) => (
            <TabsTrigger
              key={opt.value}
              value={opt.value}
              className="min-w-[44px] px-3"
            >
              {opt.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* ── Priority filter (select dropdown) ── */}
      <Select
        value={priority ?? 'all'}
        onValueChange={(val) =>
          onPriorityChange(!val || val === 'all' ? undefined : val)
        }
      >
        <SelectTrigger
          aria-label="Filter by priority"
          className="min-h-[44px] min-w-[140px]"
        >
          <SelectValue placeholder="Priority" />
        </SelectTrigger>
        <SelectContent>
          {PRIORITY_OPTIONS.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* ── Due-date sort (select dropdown, optional) ── */}
      {onSortChange && (
        <Select
          value={sortDirection ?? 'asc'}
          onValueChange={(val) =>
            onSortChange(val as 'asc' | 'desc')
          }
        >
          <SelectTrigger
            aria-label="Sort by due date"
            className="min-h-[44px] min-w-[160px]"
          >
            <ArrowUpDownIcon className="size-4 text-[var(--text-muted)]" aria-hidden="true" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {/* ── Assignee toggle ── */}
      <Button
        variant={isAssignedToMe ? 'default' : 'outline'}
        onClick={() => onAssigneeToggle(!isAssignedToMe)}
        aria-pressed={isAssignedToMe}
        className={cn(
          'min-h-[44px] gap-2',
          isAssignedToMe &&
            'border-[var(--accent-blue)] bg-[var(--accent-blue)] text-white hover:bg-[var(--accent-blue)]/90',
        )}
      >
        <UserIcon className="size-4" aria-hidden="true" />
        Assigned to me
      </Button>
    </div>
  );
};
