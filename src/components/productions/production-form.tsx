'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/trpc/client';

const TYPE_OPTIONS = [
  'short_film',
  'feature',
  'series_episode',
  'music_video',
  'commercial',
] as const;

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  type: z.enum(TYPE_OPTIONS),
  logline: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface ProductionFormProps {
  productionId?: string;
  onSuccess?: () => void;
}

export function ProductionForm({ productionId, onSuccess }: ProductionFormProps) {
  const utils = api.useUtils();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'short_film' },
  });

  const createMutation = api.production.create.useMutation({
    onSuccess: () => {
      utils.production.list.invalidate();
      onSuccess?.();
    },
  });

  const updateMutation = api.production.update.useMutation({
    onSuccess: () => {
      utils.production.list.invalidate();
      onSuccess?.();
    },
  });

  const onSubmit = async (data: FormValues) => {
    setServerError(null);
    try {
      if (productionId) {
        await updateMutation.mutateAsync({ id: productionId, ...data });
      } else {
        await createMutation.mutateAsync(data);
      }
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const inputClass =
    'w-full rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-blue)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-blue)]/20';

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && (
        <div className="rounded-lg bg-[var(--accent-rose)]/10 px-3 py-2 text-sm text-[var(--accent-rose)]">
          {serverError}
        </div>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium text-[var(--text-primary)]">Title</label>
        <input {...register('title')} placeholder="Production title" className={inputClass} />
        {errors.title && (
          <p className="mt-1 text-xs text-[var(--accent-rose)]">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-[var(--text-primary)]">
          Logline
        </label>
        <textarea
          {...register('logline')}
          rows={3}
          placeholder="Optional logline"
          className={inputClass}
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-[var(--text-primary)]">Type</label>
        <select {...register('type')} className={inputClass}>
          {TYPE_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--text-primary)]">
            Start date
          </label>
          <input {...register('startDate')} type="date" className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--text-primary)]">
            End date
          </label>
          <input {...register('endDate')} type="date" className={inputClass} />
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-[var(--accent-blue)] px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {isSubmitting ? 'Saving…' : productionId ? 'Update production' : 'Create production'}
      </button>
    </form>
  );
}
