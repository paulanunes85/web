import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RegisterForm } from './register-form';

// ── Mocks ──
const pushMock = vi.fn();
const refreshMock = vi.fn();
const mutateAsyncMock = vi.fn();

vi.mock('next-auth/react', () => ({
  signIn: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, refresh: refreshMock }),
}));

vi.mock('@/lib/trpc/client', () => ({
  api: {
    auth: {
      register: {
        useMutation: () => ({
          mutateAsync: mutateAsyncMock,
        }),
      },
    },
  },
  trpc: {
    auth: {
      register: {
        useMutation: () => ({
          mutateAsync: mutateAsyncMock,
        }),
      },
    },
  },
}));

describe('RegisterForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render name input with label', () => {
    render(<RegisterForm />);
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveAttribute('type', 'text');
  });

  it('should render email input with label', () => {
    render(<RegisterForm />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
  });

  it('should render password input with label', () => {
    render(<RegisterForm />);
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
  });

  it('should render confirm password input with label', () => {
    render(<RegisterForm />);
    expect(screen.getByLabelText('Confirm password')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirm password')).toHaveAttribute('type', 'password');
  });

  it('should render submit button with "Create account" text', () => {
    render(<RegisterForm />);
    expect(screen.getByRole('button', { name: 'Create account' })).toBeInTheDocument();
  });

  it('should show validation error for short name', async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);

    await user.type(screen.getByLabelText('Name'), 'A');
    await user.type(screen.getByLabelText('Email'), 'user@example.com');
    await user.type(screen.getByLabelText('Password'), 'validpassword123');
    await user.type(screen.getByLabelText('Confirm password'), 'validpassword123');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => {
      expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument();
    });
  });

  it('should show validation error for invalid email', async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);

    await user.type(screen.getByLabelText('Name'), 'Alice');
    await user.type(screen.getByLabelText('Email'), 'not-an-email');
    await user.type(screen.getByLabelText('Password'), 'validpassword123');
    await user.type(screen.getByLabelText('Confirm password'), 'validpassword123');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => {
      expect(screen.getByText('Invalid email address')).toBeInTheDocument();
    });
  });

  it('should show validation error for short password', async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);

    await user.type(screen.getByLabelText('Name'), 'Alice');
    await user.type(screen.getByLabelText('Email'), 'user@example.com');
    await user.type(screen.getByLabelText('Password'), 'short');
    await user.type(screen.getByLabelText('Confirm password'), 'short');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => {
      expect(screen.getByText('Password must be at least 8 characters')).toBeInTheDocument();
    });
  });

  it('should show validation error when passwords do not match', async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);

    await user.type(screen.getByLabelText('Name'), 'Alice');
    await user.type(screen.getByLabelText('Email'), 'user@example.com');
    await user.type(screen.getByLabelText('Password'), 'validpassword123');
    await user.type(screen.getByLabelText('Confirm password'), 'differentpass99');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => {
      expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
    });
  });

  it('should call register mutation on valid submission', async () => {
    const user = userEvent.setup();
    mutateAsyncMock.mockResolvedValue({ id: 'user-1' });
    const { signIn } = await import('next-auth/react');
    vi.mocked(signIn).mockResolvedValue({ error: undefined, ok: true, status: 200, url: '' } as never);

    render(<RegisterForm />);

    await user.type(screen.getByLabelText('Name'), 'Alice');
    await user.type(screen.getByLabelText('Email'), 'alice@example.com');
    await user.type(screen.getByLabelText('Password'), 'securepass123');
    await user.type(screen.getByLabelText('Confirm password'), 'securepass123');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => {
      expect(mutateAsyncMock).toHaveBeenCalledWith({
        displayName: 'Alice',
        email: 'alice@example.com',
        password: 'securepass123',
      });
    });
  });

  it('should disable submit button while submitting', async () => {
    const user = userEvent.setup();
    // Keep the mutation pending to observe the submitting state
    mutateAsyncMock.mockImplementation(() => new Promise(() => {}));

    render(<RegisterForm />);

    await user.type(screen.getByLabelText('Name'), 'Alice');
    await user.type(screen.getByLabelText('Email'), 'alice@example.com');
    await user.type(screen.getByLabelText('Password'), 'securepass123');
    await user.type(screen.getByLabelText('Confirm password'), 'securepass123');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Creating account…' })).toBeDisabled();
    });
  });
});
