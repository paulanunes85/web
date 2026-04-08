import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { AvatarStack } from './avatar-stack';

const makeUsers = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: `user-${i + 1}`,
    name: `User ${i + 1}`,
    image: null,
  }));

describe('AvatarStack', () => {
  it('should render all users when count is less than or equal to max', () => {
    const users = makeUsers(3);
    render(<AvatarStack users={users} />);

    for (const user of users) {
      expect(screen.getByTitle(user.name)).toBeInTheDocument();
    }
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();
  });

  it('should render exactly max users and no overflow when count equals max', () => {
    const users = makeUsers(4);
    render(<AvatarStack users={users} max={4} />);

    for (const user of users) {
      expect(screen.getByTitle(user.name)).toBeInTheDocument();
    }
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();
  });

  it('should show overflow "+N" when users exceed default max of 4', () => {
    const users = makeUsers(7);
    render(<AvatarStack users={users} />);

    // Only first 4 should be visible
    expect(screen.getByTitle('User 1')).toBeInTheDocument();
    expect(screen.getByTitle('User 4')).toBeInTheDocument();
    expect(screen.queryByTitle('User 5')).not.toBeInTheDocument();

    // Overflow indicator
    expect(screen.getByText('+3')).toBeInTheDocument();
  });

  it('should respect custom max prop', () => {
    const users = makeUsers(5);
    render(<AvatarStack users={users} max={2} />);

    expect(screen.getByTitle('User 1')).toBeInTheDocument();
    expect(screen.getByTitle('User 2')).toBeInTheDocument();
    expect(screen.queryByTitle('User 3')).not.toBeInTheDocument();
    expect(screen.getByText('+3')).toBeInTheDocument();
  });

  it('should render user initials when no image is provided', () => {
    const users = [{ id: '1', name: 'Alice', image: null }];
    render(<AvatarStack users={users} />);

    expect(screen.getByTitle('Alice')).toHaveTextContent('A');
  });

  it('should render img element when image URL is provided', () => {
    const users = [{ id: '1', name: 'Bob', image: 'https://example.com/bob.jpg' }];
    render(<AvatarStack users={users} />);

    const img = screen.getByRole('img', { name: 'Bob' });
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', 'https://example.com/bob.jpg');
  });

  it('should apply sm size classes by default', () => {
    const users = makeUsers(1);
    render(<AvatarStack users={users} />);

    const avatar = screen.getByTitle('User 1');
    expect(avatar.className).toContain('h-7');
    expect(avatar.className).toContain('w-7');
  });

  it('should apply md size classes when size="md"', () => {
    const users = makeUsers(1);
    render(<AvatarStack users={users} size="md" />);

    const avatar = screen.getByTitle('User 1');
    expect(avatar.className).toContain('h-9');
    expect(avatar.className).toContain('w-9');
  });

  it('should apply additional className', () => {
    const users = makeUsers(1);
    const { container } = render(<AvatarStack users={users} className="gap-4" />);
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain('gap-4');
  });
});
