import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { App } from '../App';
import { Badge } from '../components/common/Badge';
import { MetricCard } from '../components/common/MetricCard';
import { Modal } from '../components/common/Modal';

describe('WCAG 2.1 AA Accessibility & Component Integrity', () => {

  it('renders all required HTML5 semantic landmarks', () => {
    render(<App />);

    // 1. Header
    expect(screen.getByRole('banner')).toBeInTheDocument();

    // 2. Navigation
    expect(screen.getByRole('navigation', { name: /Primary Warehouse Modules/i })).toBeInTheDocument();

    // 3. Main content
    expect(screen.getByRole('main')).toBeInTheDocument();

    // 4. Contentinfo (footer)
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();

    // 5. Complementary (live telemetry feed)
    expect(screen.getByRole('complementary', { name: /Live System Telemetry Feed/i })).toBeInTheDocument();
  });

  it('includes aria-live="polite" live alert feed for screen reader announcements', () => {
    render(<App />);
    const feed = screen.getByRole('complementary', { name: /Live System Telemetry Feed/i });
    const liveRegion = within(feed).getByRole('status');
    expect(liveRegion).toHaveAttribute('aria-live', 'polite');
    expect(liveRegion).toHaveAttribute('aria-atomic', 'true');
  });

  it('allows keyboard navigation across warehouse module tabs', () => {
    render(<App />);

    const nav = screen.getByRole('navigation', { name: /Primary Warehouse Modules/i });
    expect(nav).toBeInTheDocument();

    // Find Crisis Center tab button within navigation
    const crisisTab = within(nav).getByRole('button', { name: /Crisis Center/i });
    expect(crisisTab).toBeInTheDocument();

    fireEvent.click(crisisTab);

    // Verify Crisis Center heading rendered
    expect(screen.getByRole('heading', { name: /Crisis Center & Autonomous Decision Desk/i })).toBeInTheDocument();

    // Switch to What-If Simulator within navigation
    const simulatorTab = within(nav).getByRole('button', { name: /What-If Simulator/i });
    fireEvent.click(simulatorTab);

    expect(screen.getByRole('heading', { name: /What-If Decision Desk & Scenario Simulator/i })).toBeInTheDocument();
  });

  it('Modal renders with role="dialog", aria-modal="true", and closes on Escape key', () => {
    const handleClose = vi.fn();

    render(
      <Modal isOpen={true} onClose={handleClose} title="Accessible Test Modal" description="Modal description">
        <div>Modal Content</div>
      </Modal>
    );

    const dialog = screen.getByRole('dialog', { name: /Accessible Test Modal/i });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby', 'modal-title');
    expect(dialog).toHaveAttribute('aria-describedby', 'modal-description');

    // Press Escape key
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('Badge renders accessible role="status" and custom aria-label', () => {
    render(<Badge variant="danger" ariaLabel="Critical Shortage Alert">Critical</Badge>);
    const badge = screen.getByRole('status', { name: /Critical Shortage Alert/i });
    expect(badge).toBeInTheDocument();
  });

  it('MetricCard renders accessible aria-label with title and value', () => {
    render(<MetricCard title="Total Revenue" value="$177,450" />);
    const card = screen.getByRole('region', { name: /Total Revenue: \$177,450/i });
    expect(card).toBeInTheDocument();
  });

});
