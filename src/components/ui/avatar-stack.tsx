import { cn } from '@/lib/utils';

interface Avatar {
  id: string;
  name: string;
  image?: string | null;
}

interface AvatarStackProps {
  users: Avatar[];
  max?: number;
  size?: 'sm' | 'md';
  className?: string;
}

export function AvatarStack({ users, max = 4, size = 'sm', className }: AvatarStackProps) {
  const visible = users.slice(0, max);
  const overflow = users.length - max;

  const sizeClass = size === 'sm' ? 'h-7 w-7 text-xs' : 'h-9 w-9 text-sm';

  return (
    <div className={cn('flex -space-x-2', className)}>
      {visible.map((user) => (
        <div
          key={user.id}
          title={user.name}
          className={cn(
            'inline-flex items-center justify-center rounded-full border-2 border-[var(--bg-primary)] bg-[var(--accent-blue)] font-medium text-white',
            sizeClass,
          )}
        >
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image}
              alt={user.name}
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            user.name[0]?.toUpperCase()
          )}
        </div>
      ))}

      {overflow > 0 && (
        <div
          className={cn(
            'inline-flex items-center justify-center rounded-full border-2 border-[var(--bg-primary)] bg-[var(--bg-tertiary)] font-medium text-[var(--text-secondary)]',
            sizeClass,
          )}
        >
          +{overflow}
        </div>
      )}
    </div>
  );
}
