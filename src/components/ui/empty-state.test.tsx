import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { EmptyState } from './empty-state';

describe('EmptyState', () => {
  it('should render title as a heading', () => {
    render(<EmptyState title="No items found" />);
    expect(screen.getByRole('heading', { name: 'No items found' })).toBeInTheDocument();
  });

  it('should render description when provided', () => {
    render(<EmptyState title="No items found" description="Try adjusting your filters" />);
    expect(screen.getByText('Try adjusting your filters')).toBeInTheDocument();
  });

  it('should not render description paragraph when not provided', () => {
    const { container } = render(<EmptyState title="No items found" />);
    const paragraphs = container.querySelectorAll('p');
    expect(paragraphs).toHaveLength(0);
  });

  it('should render action when provided', () => {
    render(
      <EmptyState
        title="No items found"
        action={<button>Create new item</button>}
      />,
    );
    expect(screen.getByRole('button', { name: 'Create new item' })).toBeInTheDocument();
  });

  it('should not render action when not provided', () => {
    render(<EmptyState title="No items found" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('should apply additional className', () => {
    const { container } = render(<EmptyState title="Empty" className="my-custom-class" />);
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain('my-custom-class');
  });
});
