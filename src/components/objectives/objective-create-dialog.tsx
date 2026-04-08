'use client';

import { useState } from 'react';
import { api } from '@/lib/trpc/client';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select';
import { PlusIcon } from 'lucide-react';
import type { ObjectivePriority } from '@cineboard/validators';

interface ObjectiveCreateDialogProps {
  productionId: string;
  departmentId?: string;
}

const PRIORITY_OPTIONS: { value: ObjectivePriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

export function ObjectiveCreateDialog({
  productionId,
  departmentId,
}: ObjectiveCreateDialogProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<ObjectivePriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>(
    departmentId ? [departmentId] : [],
  );

  const utils = api.useUtils();
  const { data: departments } = api.department.list.useQuery({ productionId });

  const createMutation = api.objective.create.useMutation({
    onSuccess: () => {
      void utils.objective.list.invalidate();
      resetForm();
      setOpen(false);
    },
  });

  function resetForm() {
    setTitle('');
    setDescription('');
    setPriority('medium');
    setDueDate('');
    setSelectedDepartments(departmentId ? [departmentId] : []);
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) resetForm();
  }

  function toggleDepartment(deptId: string) {
    setSelectedDepartments((prev) =>
      prev.includes(deptId) ? prev.filter((id) => id !== deptId) : [...prev, deptId],
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    createMutation.mutate({
      productionId,
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      dueDate: dueDate || undefined,
      departmentIds: selectedDepartments,
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={<Button size="sm" />}
      >
        <PlusIcon data-icon="inline-start" aria-hidden="true" />
        Add Objective
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Objective</DialogTitle>
          <DialogDescription>
            Add a new objective to track progress for this production.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          {/* Title */}
          <div className="grid gap-2">
            <Label htmlFor="obj-title">
              Title <span className="text-[var(--accent-rose)]">*</span>
            </Label>
            <Input
              id="obj-title"
              placeholder="Enter objective title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={255}
              required
              autoFocus
            />
          </div>

          {/* Description */}
          <div className="grid gap-2">
            <Label htmlFor="obj-desc">Description</Label>
            <Textarea
              id="obj-desc"
              placeholder="Optional description…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={5000}
              rows={3}
            />
          </div>

          {/* Priority & Due Date row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="obj-priority">Priority</Label>
              <Select value={priority} onValueChange={(val) => setPriority(val as ObjectivePriority)}>
                <SelectTrigger className="w-full" id="obj-priority">
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITY_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="obj-due">Due Date</Label>
              <Input
                id="obj-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          {/* Departments */}
          {departments && departments.length > 0 && (
            <fieldset className="grid gap-2">
              <Label>Departments</Label>
              <div className="grid gap-2 rounded-lg border border-input p-3">
                {departments.map((dept) => (
                  <label
                    key={dept.id}
                    className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-md px-2 py-1 text-sm hover:bg-[var(--bg-secondary)]"
                  >
                    <Checkbox
                      checked={selectedDepartments.includes(dept.id)}
                      onCheckedChange={() => toggleDepartment(dept.id)}
                    />
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: dept.color }}
                      aria-hidden="true"
                    />
                    <span className="text-[var(--text-primary)]">{dept.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <DialogFooter>
            <DialogClose render={<Button variant="outline" type="button" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={!title.trim() || createMutation.isPending}>
              {createMutation.isPending ? 'Creating…' : 'Create Objective'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
