'use client';

import { useState, useCallback, useEffect } from 'react';
import { toast } from 'sonner';
import { UserPlus, Search, Loader2, X } from 'lucide-react';
import { api } from '@/lib/trpc/client';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const MEMBER_ROLES = [
  'director',
  'assistant_director',
  'director_of_photography',
  'art_director',
  'sound_designer',
  'production_designer',
  'wardrobe',
  'props',
  'editor',
  'producer',
  'general_crew',
] as const;

type MemberRole = (typeof MEMBER_ROLES)[number];

const ROLE_LABELS: Record<MemberRole, string> = {
  director: 'Director',
  assistant_director: 'Assistant Director',
  director_of_photography: 'Director of Photography',
  art_director: 'Art Director',
  sound_designer: 'Sound Designer',
  production_designer: 'Production Designer',
  wardrobe: 'Wardrobe',
  props: 'Props',
  editor: 'Editor',
  producer: 'Producer',
  general_crew: 'General Crew',
};

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface SelectedUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string | null;
}

interface InviteMemberDialogProps {
  productionId: string;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const InviteMemberDialog = ({ productionId }: InviteMemberDialogProps) => {
  /* --- local state ------------------------------------------------ */
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<SelectedUser | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<MemberRole[]>([]);

  const utils = api.useUtils();

  /* --- debounce search (300 ms) ----------------------------------- */
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  /* --- queries & mutations ---------------------------------------- */
  const { data: searchResults, isLoading: isSearching } = api.user.search.useQuery(
    { query: debouncedSearch },
    { enabled: debouncedSearch.length >= 2 },
  );

  const addMemberMutation = api.production.addMember.useMutation({
    onSuccess: () => {
      void utils.production.byId.invalidate({ productionId });
      toast.success('Member invited successfully');
      setOpen(false);
      resetState();
    },
    onError: (error) => {
      toast.error(error.message ?? 'Failed to invite member');
    },
  });

  /* --- handlers --------------------------------------------------- */
  const resetState = useCallback(() => {
    setSearchTerm('');
    setDebouncedSearch('');
    setSelectedUser(null);
    setSelectedRoles([]);
  }, []);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      setOpen(nextOpen);
      if (!nextOpen) resetState();
    },
    [resetState],
  );

  const handleSelectUser = useCallback(
    (user: SelectedUser) => {
      setSelectedUser(user);
      setSearchTerm('');
      setDebouncedSearch('');
    },
    [],
  );

  const handleRoleToggle = useCallback((role: MemberRole, checked: boolean) => {
    setSelectedRoles((prev) =>
      checked ? [...prev, role] : prev.filter((r) => r !== role),
    );
  }, []);

  const handleSubmit = useCallback(() => {
    if (!selectedUser || selectedRoles.length === 0) return;

    addMemberMutation.mutate({
      productionId,
      userId: selectedUser.id,
      role: selectedRoles,
    });
  }, [selectedUser, selectedRoles, productionId, addMemberMutation]);

  const isSubmitDisabled =
    !selectedUser || selectedRoles.length === 0 || addMemberMutation.isPending;

  /* --- render ----------------------------------------------------- */
  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button size="default" />}>
        <UserPlus className="size-4" data-icon="inline-start" aria-hidden="true" />
        Invite Member
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Invite a Member</DialogTitle>
          <DialogDescription>
            Search for a user by email and assign one or more roles to add them to
            this production.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* ---- selected user chip OR search input ---------------- */}
          {selectedUser ? (
            <div className="flex items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-3">
              <Avatar size="default">
                {selectedUser.avatarUrl ? (
                  <AvatarImage
                    src={selectedUser.avatarUrl}
                    alt={selectedUser.displayName}
                  />
                ) : null}
                <AvatarFallback>
                  {getInitials(selectedUser.displayName)}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                  {selectedUser.displayName}
                </p>
                <p className="truncate text-xs text-[var(--text-secondary)]">
                  {selectedUser.email}
                </p>
              </div>

              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setSelectedUser(null)}
                aria-label="Remove selected user"
              >
                <X className="size-4" aria-hidden="true" />
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="member-search">Search by email</Label>

              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <Input
                  id="member-search"
                  type="email"
                  placeholder="colleague@example.com"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                  autoComplete="off"
                />
              </div>

              {/* ---- search results ------------------------------- */}
              {debouncedSearch.length >= 2 && (
                <div className="overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg-primary)]">
                  {isSearching ? (
                    <SearchResultsSkeleton />
                  ) : searchResults?.length ? (
                    <ScrollArea className="max-h-48">
                      <ul role="listbox" aria-label="Search results">
                        {searchResults.map((user) => (
                          <li key={user.id} role="option" aria-selected={false}>
                            <button
                              type="button"
                              onClick={() =>
                                handleSelectUser({
                                  id: user.id,
                                  email: user.email,
                                  displayName: user.displayName,
                                  avatarUrl: user.avatarUrl,
                                })
                              }
                              className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-[var(--bg-tertiary)] focus-visible:bg-[var(--bg-tertiary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-blue)] focus-visible:ring-offset-2"
                            >
                              <Avatar size="default">
                                {user.avatarUrl ? (
                                  <AvatarImage
                                    src={user.avatarUrl}
                                    alt={user.displayName}
                                  />
                                ) : null}
                                <AvatarFallback>
                                  {getInitials(user.displayName)}
                                </AvatarFallback>
                              </Avatar>

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                                  {user.displayName}
                                </p>
                                <p className="truncate text-xs text-[var(--text-secondary)]">
                                  {user.email}
                                </p>
                              </div>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </ScrollArea>
                  ) : (
                    <p className="px-3 py-4 text-center text-sm text-[var(--text-secondary)]">
                      No users found for &ldquo;{debouncedSearch}&rdquo;
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ---- role selection ----------------------------------- */}
          {selectedUser && (
            <div className="space-y-3">
              <Label>
                Roles{' '}
                <span className="text-xs font-normal text-[var(--text-secondary)]">
                  (select at least one)
                </span>
              </Label>

              <ScrollArea className="max-h-56">
                <div className="grid grid-cols-2 gap-1">
                  {MEMBER_ROLES.map((role) => {
                    const isChecked = selectedRoles.includes(role);
                    const checkboxId = `role-${role}`;

                    return (
                      <label
                        key={role}
                        htmlFor={checkboxId}
                        className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-[var(--bg-tertiary)]"
                      >
                        <Checkbox
                          id={checkboxId}
                          checked={isChecked}
                          onCheckedChange={(checked) =>
                            handleRoleToggle(role, Boolean(checked))
                          }
                        />
                        <span className="text-sm text-[var(--text-primary)]">
                          {ROLE_LABELS[role]}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </ScrollArea>

              {selectedRoles.length > 0 && (
                <div className="flex flex-wrap gap-1.5" aria-label="Selected roles">
                  {selectedRoles.map((role) => (
                    <Badge key={role} variant="secondary">
                      {ROLE_LABELS[role]}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button onClick={handleSubmit} disabled={isSubmitDisabled}>
            {addMemberMutation.isPending ? (
              <Loader2
                className="size-4 animate-spin"
                data-icon="inline-start"
                aria-hidden="true"
              />
            ) : null}
            {addMemberMutation.isPending ? 'Inviting…' : 'Invite Member'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

/* ------------------------------------------------------------------ */
/*  Skeleton sub-component                                             */
/* ------------------------------------------------------------------ */

function SearchResultsSkeleton() {
  return (
    <div className="space-y-2 p-3" aria-busy="true" aria-label="Loading search results">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-8 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3 w-36" />
          </div>
        </div>
      ))}
    </div>
  );
}
