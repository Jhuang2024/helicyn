import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ControlPlaneShell } from './ControlPlaneShell';

afterEach(() => { cleanup(); sessionStorage.clear(); });

function setup() {
  render(<MemoryRouter><ControlPlaneShell /></MemoryRouter>);
  return userEvent.setup();
}

describe('Control Plane dashboard', () => {
  it('filters workloads and changes chart without playback controls', async () => {
    const user = setup();
    expect(screen.queryByRole('slider')).toBeNull();
    await user.click(screen.getByRole('button', { name: /^US West/ }));
    const table = within(screen.getByRole('region', { name: 'Workloads' }));
    expect(table.getAllByRole('button')).toHaveLength(2);
    expect(table.queryByText('Matrix transform')).toBeNull();
    await user.click(screen.getByRole('button', { name: /Electricity cost/ }));
    expect(screen.getByRole('region', { name: 'Electricity cost history' })).toBeTruthy();
    await user.click(screen.getByText(/Show all regions/));
    expect(table.getAllByRole('button')).toHaveLength(8);
  });

  it('connects cost and emissions targets, placement, activity and undo', async () => {
    const user = setup();
    const review = within(screen.getByRole('region', { name: 'Placement review' }));
    expect(review.getByText('US Central', { selector: 'strong' })).toBeTruthy();
    await user.selectOptions(screen.getByLabelText('Optimize for'), 'carbon');
    expect(review.getByText('EU West', { selector: 'strong' })).toBeTruthy();
    await user.click(review.getByText('Apply in simulation'));
    expect(screen.getByText('Moved')).toBeTruthy();
    expect(screen.getByText('Original placement')).toBeTruthy();
    expect(screen.getByText('Asia Pacific → EU West')).toBeTruthy();
    await user.click(screen.getByText('Undo last decision'));
    expect(screen.queryByText('Moved')).toBeNull();
    expect(screen.getByText(/Undone/)).toBeTruthy();
  });

  it('runs a new forecast for a different task size', async () => {
    const user = setup();
    const input = screen.getByRole('spinbutton');
    await user.clear(input);
    await user.type(input, '140');
    await user.click(screen.getByText('Recalculate'));
    expect(screen.getByText('Forecast updated.')).toBeTruthy();
    expect(screen.getByText('Compare five data centers')).toBeTruthy();
    expect(screen.getByRole('spinbutton')).toHaveValue(140);
  });

  it('keeps a workload in place and asks before clearing decisions', async () => {
    const user = setup();
    await user.click(screen.getByText('Keep here'));
    expect(screen.getByText('Kept')).toBeTruthy();
    expect(screen.queryByText('Original placement')).toBeNull();
    await user.selectOptions(screen.getByLabelText('Operating scenario'), 'cooling');
    await user.click(screen.getByText('Cancel'));
    expect(screen.getByText('Kept')).toBeTruthy();
    await user.selectOptions(screen.getByLabelText('Operating scenario'), 'cooling');
    await user.click(screen.getByText('Confirm'));
    expect(screen.getByText('Cooling limit')).toBeTruthy();
    expect(screen.queryByText('Kept')).toBeNull();
  });
});
