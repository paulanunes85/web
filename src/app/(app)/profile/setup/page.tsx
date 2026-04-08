'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/trpc/client';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

const schema = z.object({
  displayName: z
    .string()
    .min(2, 'Display name must be at least 2 characters')
    .max(100, 'Display name must be at most 100 characters')
    .trim(),
});

type FormValues = z.infer<typeof schema>;

const ROLES = [
  { value: 'director', label: 'Director' },
  { value: 'assistant_director', label: 'Assistant Director' },
  { value: 'director_of_photography', label: 'Director of Photography' },
  { value: 'art_director', label: 'Art Director' },
  { value: 'sound_designer', label: 'Sound Designer' },
  { value: 'production_designer', label: 'Production Designer' },
  { value: 'wardrobe', label: 'Wardrobe' },
  { value: 'props', label: 'Props' },
  { value: 'editor', label: 'Editor' },
  { value: 'producer', label: 'Producer' },
  { value: 'general_crew', label: 'General Crew' },
] as const;

function ProfileSetupPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<Set<string>>(new Set());

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const updateMutation = api.user.update.useMutation({
    onSuccess: () => {
      router.push('/dashboard');
      router.refresh();
    },
    onError: (err) => {
      setServerError(err.message);
    },
  });

  const onSubmit = (data: FormValues) => {
    setServerError(null);
    updateMutation.mutate({ displayName: data.displayName });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-secondary)] p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Complete your profile</CardTitle>
          <CardDescription>
            Set your display name and select your roles to get started.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            {serverError && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {serverError}
              </p>
            )}

            <div className="space-y-2">
              <Label htmlFor="displayName">Display name</Label>
              <Input
                id="displayName"
                placeholder="Your name"
                autoFocus
                {...register('displayName')}
              />
              {errors.displayName && (
                <p className="text-xs text-destructive">{errors.displayName.message}</p>
              )}
            </div>

            {/* Role Picker */}
            <div className="space-y-3">
              <Label>Your roles</Label>
              <p className="text-xs text-[var(--text-secondary)]">
                Select the roles that describe what you do on set.
              </p>
              <div
                role="group"
                aria-label="Role selection"
                className="grid grid-cols-2 gap-1"
              >
                {ROLES.map((role) => {
                  const isChecked = selectedRoles.has(role.value);
                  const checkboxId = `role-${role.value}`;
                  return (
                    <label
                      key={role.value}
                      htmlFor={checkboxId}
                      className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors hover:bg-[var(--bg-tertiary)]"
                    >
                      <Checkbox
                        id={checkboxId}
                        checked={isChecked}
                        onCheckedChange={(checked) => {
                          setSelectedRoles((prev) => {
                            const next = new Set(prev);
                            if (checked) {
                              next.add(role.value);
                            } else {
                              next.delete(role.value);
                            }
                            return next;
                          });
                        }}
                      />
                      <span className="text-sm text-[var(--text-primary)]">
                        {role.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </CardContent>

          <CardFooter>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Continue to Dashboard'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

export default ProfileSetupPage;
