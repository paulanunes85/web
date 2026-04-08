import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ProductionCard } from './production-card';

// Mock next/link to render a plain anchor
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const baseProduction = {
  id: 'prod-1',
  title: 'My Short Film',
  type: 'short_film' as const,
  status: 'development' as const,
  logline: null,
  startDate: null,
  endDate: null,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  ownerId: 'user-1',
};

describe('ProductionCard', () => {
  it('should render production title', () => {
    render(<ProductionCard production={baseProduction} />);
    expect(screen.getByRole('heading', { name: 'My Short Film' })).toBeInTheDocument();
  });

  it('should link to the correct production URL', () => {
    render(<ProductionCard production={baseProduction} />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/productions/prod-1');
  });

  it('should show the production type as a StatusPill', () => {
    render(<ProductionCard production={baseProduction} />);
    expect(screen.getByText('Short Film')).toBeInTheDocument();
  });

  it('should show logline when present', () => {
    const production = { ...baseProduction, logline: 'A thrilling adventure story' };
    render(<ProductionCard production={production} />);
    expect(screen.getByText('A thrilling adventure story')).toBeInTheDocument();
  });

  it('should not show logline when absent', () => {
    render(<ProductionCard production={baseProduction} />);
    expect(screen.queryByText('A thrilling adventure story')).not.toBeInTheDocument();
  });

  it('should show start date when present', () => {
    const production = { ...baseProduction, startDate: new Date('2024-03-15T12:00:00') };
    render(<ProductionCard production={production} />);
    expect(screen.getByText('Start')).toBeInTheDocument();
    expect(screen.getByText('Mar 15, 2024')).toBeInTheDocument();
  });

  it('should show end date when present', () => {
    const production = { ...baseProduction, endDate: new Date('2024-06-30T12:00:00') };
    render(<ProductionCard production={production} />);
    expect(screen.getByText('End')).toBeInTheDocument();
    expect(screen.getByText('Jun 30, 2024')).toBeInTheDocument();
  });

  it('should not show date labels when dates are absent', () => {
    render(<ProductionCard production={baseProduction} />);
    expect(screen.queryByText('Start')).not.toBeInTheDocument();
    expect(screen.queryByText('End')).not.toBeInTheDocument();
  });

  it('should apply additional className', () => {
    render(<ProductionCard production={baseProduction} className="col-span-2" />);
    const link = screen.getByRole('link');
    expect(link.className).toContain('col-span-2');
  });
});
