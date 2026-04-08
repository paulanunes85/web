'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { api } from '@/lib/trpc/client';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

const PRODUCTION_TYPES = [
  { value: 'short_film', label: 'Short Film' },
  { value: 'feature', label: 'Feature Film' },
  { value: 'series_episode', label: 'Series Episode' },
  { value: 'music_video', label: 'Music Video' },
  { value: 'commercial', label: 'Commercial' },
] as const;

const DEFAULT_DEPARTMENTS = [
  { name: 'Photography', color: '#6ea8fe' },
  { name: 'Art', color: '#75d9a0' },
  { name: 'Sound', color: '#ffda6a' },
  { name: 'Wardrobe', color: '#f4a3b5' },
  { name: 'Props', color: '#b4a7d6' },
  { name: 'Makeup', color: '#ff9f43' },
  { name: 'Production', color: '#54a0ff' },
  { name: 'Post-Production', color: '#5f27cd' },
] as const;

type ProductionType = (typeof PRODUCTION_TYPES)[number]['value'];

const schema = z.object({
  title: z.string().min(1, 'Title is required').max(255).trim(),
  type: z.enum(['short_film', 'feature', 'series_episode', 'music_video', 'commercial']),
  logline: z.string().max(500).trim().optional(),
  vision: z.string().max(2000).trim().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function NewProductionPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [selectedDepts, setSelectedDepts] = useState<Set<string>>(
    new Set(DEFAULT_DEPARTMENTS.map((d) => d.name)),
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'short_film' },
  });

  const currentType = watch('type');

  const createProduction = api.production.create.useMutation();
  const createDepartment = api.department.create.useMutation();

  const handleDeptToggle = (name: string, checked: boolean) => {
    setSelectedDepts((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(name);
      } else {
        next.delete(name);
      }
      return next;
    });
  };

  const onSubmit = async (data: FormValues) => {
    setServerError(null);
    try {
      const production = await createProduction.mutateAsync({
        title: data.title,
        type: data.type,
        logline: data.logline || undefined,
        directorVision: data.vision ? { text: data.vision } : undefined,
        startDate: data.startDate || undefined,
        endDate: data.endDate || undefined,
      });

      const deptEntries = DEFAULT_DEPARTMENTS.filter((d) => selectedDepts.has(d.name));
      if (deptEntries.length > 0) {
        await Promise.all(
          deptEntries.map((dept, idx) =>
            createDepartment.mutateAsync({
              productionId: production.id,
              name: dept.name,
              color: dept.color,
              sortOrder: idx,
            }),
          ),
        );
      }

      router.push(`/productions/${production.id}`);
      router.refresh();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Failed to create production');
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-6">
      <Link
        href="/productions"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Productions
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>New Production</CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {serverError && (
              <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {serverError}
              </p>
            )}

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                placeholder="My Production"
                aria-required="true"
                aria-invalid={!!errors.title}
                {...register('title')}
              />
              {errors.title && (
                <p className="text-xs text-destructive">{errors.title.message}</p>
              )}
            </div>

            {/* Type */}
            <div className="space-y-2">
              <Label htmlFor="type">
                Type <span className="text-destructive">*</span>
              </Label>
              <Select
                value={currentType}
                onValueChange={(val) => setValue('type', val as ProductionType)}
              >
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {PRODUCTION_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Logline */}
            <div className="space-y-2">
              <Label htmlFor="logline">Logline</Label>
              <Textarea
                id="logline"
                placeholder="A brief summary of your production..."
                rows={3}
                {...register('logline')}
              />
            </div>

            {/* Director's Vision */}
            <div className="space-y-2">
              <Label htmlFor="vision">Director&apos;s Vision</Label>
              <Textarea
                id="vision"
                placeholder="Creative vision, tone, references, visual style..."
                rows={4}
                {...register('vision')}
              />
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start date</Label>
                <Input id="startDate" type="date" {...register('startDate')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End date</Label>
                <Input id="endDate" type="date" {...register('endDate')} />
              </div>
            </div>

            {/* Departments */}
            <div className="space-y-3">
              <Label>Departments</Label>
              <p className="text-xs text-[var(--text-secondary)]">
                Select the departments for this production. You can add more later.
              </p>
              <div role="group" aria-label="Department selection" className="grid grid-cols-2 gap-1">
                {DEFAULT_DEPARTMENTS.map((dept) => {
                  const isChecked = selectedDepts.has(dept.name);
                  const checkboxId = `dept-${dept.name.toLowerCase().replace(/\s+/g, '-')}`;
                  return (
                    <label
                      key={dept.name}
                      htmlFor={checkboxId}
                      className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors hover:bg-[var(--bg-tertiary)]"
                    >
                      <Checkbox
                        id={checkboxId}
                        checked={isChecked}
                        onCheckedChange={(checked) =>
                          handleDeptToggle(dept.name, Boolean(checked))
                        }
                      />
                      <span
                        className="mr-1.5 inline-block size-2.5 rounded-full"
                        style={{ backgroundColor: dept.color }}
                        aria-hidden="true"
                      />
                      <span className="text-sm text-[var(--text-primary)]">{dept.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/productions')}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} className="flex-1">
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Creating…
                  </>
                ) : (
                  'Create Production'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
