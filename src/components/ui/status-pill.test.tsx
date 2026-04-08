import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { StatusPill } from './status-pill';

describe('StatusPill', () => {
  // ── Objective statuses ──
  it('should render "To Do" label for todo status', () => {
    render(<StatusPill status="todo" />);
    expect(screen.getByText('To Do')).toBeInTheDocument();
  });

  it('should render "In Progress" label for in_progress status', () => {
    render(<StatusPill status="in_progress" />);
    expect(screen.getByText('In Progress')).toBeInTheDocument();
  });

  it('should render "Done" label for done status', () => {
    render(<StatusPill status="done" />);
    expect(screen.getByText('Done')).toBeInTheDocument();
  });

  // ── Priority levels ──
  it('should render "Low" label for low priority', () => {
    render(<StatusPill status="low" />);
    expect(screen.getByText('Low')).toBeInTheDocument();
  });

  it('should render "Medium" label for medium priority', () => {
    render(<StatusPill status="medium" />);
    expect(screen.getByText('Medium')).toBeInTheDocument();
  });

  it('should render "High" label for high priority', () => {
    render(<StatusPill status="high" />);
    expect(screen.getByText('High')).toBeInTheDocument();
  });

  it('should render "Urgent" label for urgent priority', () => {
    render(<StatusPill status="urgent" />);
    expect(screen.getByText('Urgent')).toBeInTheDocument();
  });

  // ── Production types ──
  it('should render "Short Film" label for short_film type', () => {
    render(<StatusPill status="short_film" />);
    expect(screen.getByText('Short Film')).toBeInTheDocument();
  });

  it('should render "Feature" label for feature type', () => {
    render(<StatusPill status="feature" />);
    expect(screen.getByText('Feature')).toBeInTheDocument();
  });

  it('should render "Series" label for series_episode type', () => {
    render(<StatusPill status="series_episode" />);
    expect(screen.getByText('Series')).toBeInTheDocument();
  });

  it('should render "Music Video" label for music_video type', () => {
    render(<StatusPill status="music_video" />);
    expect(screen.getByText('Music Video')).toBeInTheDocument();
  });

  it('should render "Commercial" label for commercial type', () => {
    render(<StatusPill status="commercial" />);
    expect(screen.getByText('Commercial')).toBeInTheDocument();
  });

  // ── Production statuses ──
  it('should render "Development" label for development status', () => {
    render(<StatusPill status="development" />);
    expect(screen.getByText('Development')).toBeInTheDocument();
  });

  it('should render "Pre-production" label for pre_production status', () => {
    render(<StatusPill status="pre_production" />);
    expect(screen.getByText('Pre-production')).toBeInTheDocument();
  });

  it('should render "Completed" label for completed status', () => {
    render(<StatusPill status="completed" />);
    expect(screen.getByText('Completed')).toBeInTheDocument();
  });

  // ── Fallback ──
  it('should fall back to raw status string for unknown values', () => {
    render(<StatusPill status="some_random_thing" />);
    expect(screen.getByText('some_random_thing')).toBeInTheDocument();
  });

  // ── className prop ──
  it('should apply additional className prop', () => {
    const { container } = render(<StatusPill status="todo" className="mt-4" />);
    const pill = container.firstChild as HTMLElement;
    expect(pill.className).toContain('mt-4');
  });
});
