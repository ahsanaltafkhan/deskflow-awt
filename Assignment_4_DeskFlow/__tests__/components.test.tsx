import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StatusBadge } from '@/components/Badges';
import { Pagination } from '@/components/Pagination';

describe('StatusBadge (component)', () => {
  it('shows a human readable label for each status', () => {
    const { rerender } = render(<StatusBadge status="in_progress" />);
    expect(screen.getByTestId('status-badge')).toHaveTextContent('In Progress');
    rerender(<StatusBadge status="closed" />);
    expect(screen.getByTestId('status-badge')).toHaveTextContent('Closed');
  });
});

describe('Pagination (component)', () => {
  it('shows the range and calls onChange, disabling buttons at the edges', async () => {
    const onChange = jest.fn();
    render(<Pagination page={1} limit={10} total={25} onChange={onChange} />);
    expect(screen.getByText('Showing 1–10 of 25')).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(onChange).toHaveBeenCalledWith(2);
  });
});
