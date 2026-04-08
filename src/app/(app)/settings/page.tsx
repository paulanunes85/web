'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { BellIcon, CheckIcon } from 'lucide-react';

interface NotificationPreferences {
  statusChanges: boolean;
  mentions: boolean;
  comments: boolean;
  sharedObjectives: boolean;
}

const DEFAULT_PREFERENCES: NotificationPreferences = {
  statusChanges: true,
  mentions: true,
  comments: true,
  sharedObjectives: false,
};

const STORAGE_KEY = 'cineboard:notification-preferences';

const PREFERENCE_ITEMS: Array<{
  key: keyof NotificationPreferences;
  title: string;
  description: string;
}> = [
  {
    key: 'statusChanges',
    title: 'Status changes in your departments',
    description: 'Get notified when objectives in your departments change status.',
  },
  {
    key: 'mentions',
    title: '@mentions',
    description: 'Get notified when someone mentions you in a comment.',
  },
  {
    key: 'comments',
    title: 'Comments on objectives you\'re assigned to',
    description: 'Get notified when new comments are posted on your objectives.',
  },
  {
    key: 'sharedObjectives',
    title: 'New shared objectives',
    description: 'Get notified when someone shares an objective with you.',
  },
];

function ToggleSwitch({
  id,
  checked,
  onCheckedChange,
  'aria-describedby': ariaDescribedby,
}: {
  id: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  'aria-describedby'?: string;
}) {
  return (
    <button
      id={id}
      role="switch"
      type="button"
      aria-checked={checked}
      aria-describedby={ariaDescribedby}
      onClick={() => onCheckedChange(!checked)}
      className="relative inline-flex h-6 w-11 min-w-[44px] shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)] focus-visible:ring-offset-2 aria-checked:bg-[var(--accent-blue)] aria-[checked=false]:bg-[var(--bg-tertiary)]"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"
        data-state={checked ? 'checked' : 'unchecked'}
      />
    </button>
  );
}

function loadPreferences(): NotificationPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return DEFAULT_PREFERENCES;
    const parsed: unknown = JSON.parse(stored);
    if (typeof parsed !== 'object' || parsed === null) return DEFAULT_PREFERENCES;
    const result = { ...DEFAULT_PREFERENCES };
    for (const key of Object.keys(DEFAULT_PREFERENCES) as Array<keyof NotificationPreferences>) {
      if (key in (parsed as Record<string, unknown>) && typeof (parsed as Record<string, boolean>)[key] === 'boolean') {
        result[key] = (parsed as Record<string, boolean>)[key] ?? DEFAULT_PREFERENCES[key];
      }
    }
    return result;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function savePreferences(prefs: NotificationPreferences): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // localStorage may be unavailable
  }
}

export default function SettingsPage() {
  const [preferences, setPreferences] = useState<NotificationPreferences>(DEFAULT_PREFERENCES);
  const [mounted, setMounted] = useState(false);
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    setPreferences(loadPreferences());
    setMounted(true);
  }, []);

  const handleToggle = useCallback(
    (key: keyof NotificationPreferences, checked: boolean) => {
      setPreferences((prev) => {
        const next = { ...prev, [key]: checked };
        savePreferences(next);
        return next;
      });
      setShowSaved(true);
      setTimeout(() => setShowSaved(false), 2000);
    },
    [],
  );

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Settings</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Manage your preferences and account settings.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <BellIcon className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
              Notification Preferences
            </span>
            <span
              className={`inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-green)] transition-opacity duration-300 ${showSaved ? 'opacity-100' : 'opacity-0'}`}
              role="status"
              aria-live="polite"
            >
              <CheckIcon className="h-3 w-3" aria-hidden="true" />
              Saved
            </span>
          </CardTitle>
          <CardDescription>
            Choose which notifications you&apos;d like to receive. Preferences are saved locally.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="space-y-1" role="group" aria-label="Notification preferences">
            {PREFERENCE_ITEMS.map((item, index) => {
              const switchId = `pref-${item.key}`;
              const descId = `pref-desc-${item.key}`;
              return (
                <div key={item.key}>
                  {index > 0 && <Separator className="my-4" />}
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <Label htmlFor={switchId} className="cursor-pointer text-sm font-medium text-[var(--text-primary)]">
                        {item.title}
                      </Label>
                      <p id={descId} className="mt-0.5 text-xs text-[var(--text-secondary)]">{item.description}</p>
                    </div>
                    {mounted ? (
                      <ToggleSwitch
                        id={switchId}
                        checked={preferences[item.key]}
                        onCheckedChange={(checked) => handleToggle(item.key, checked)}
                        aria-describedby={descId}
                      />
                    ) : (
                      <div className="h-6 w-11 rounded-full bg-[var(--bg-tertiary)]" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
