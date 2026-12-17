import { render, screen } from '@testing-library/react';
import { Sidebar } from '@/components/Sidebar';
import { StatusControl } from '@/components/StatusControl';

jest.mock('next/navigation', () => ({ usePathname: () => '/dashboard' }));

describe('Role-based rendering', () => {
  it('shows the Users link only to admins', () => {
    const { rerender } = render(<Sidebar user={{ name: 'Ann', email: 'admin1@acme.com', role: 'admin' }} />);
    expect(screen.getByRole('link', { name: /users/i })).toHaveAttribute('href', '/admin/users');

    rerender(<Sidebar user={{ name: 'Cat', email: 'customer1@acme.com', role: 'customer' }} />);
    expect(screen.queryByRole('link', { name: /users/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /tickets/i })).toBeInTheDocument();
  });

  it('lets agents change status but shows customers a read-only badge', () => {
    const { rerender } = render(<StatusControl role="agent" status="open" onChange={() => {}} />);
    expect(screen.getByLabelText('Change status')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Move to In Progress' })).toBeInTheDocument();

    rerender(<StatusControl role="customer" status="open" onChange={() => {}} />);
    expect(screen.queryByLabelText('Change status')).not.toBeInTheDocument();
    expect(screen.getByTestId('status-badge')).toHaveTextContent('Open');
  });
});
