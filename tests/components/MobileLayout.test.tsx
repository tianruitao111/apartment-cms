import React from 'react';
import { render } from '@testing-library/react';
import { MobileLayout } from '../../components/MobileLayout';
import { MemoryRouter } from 'react-router-dom';

describe('MobileLayout Component', () => {
  it('should render correctly', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/mobile/tenant/home']}>
        <MobileLayout />
      </MemoryRouter>
    );
    
    expect(container).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('bg-slate-800');
  });

  it('should display correct title for tenant mode', () => {
    const { getByText } = render(
      <MemoryRouter initialEntries={['/mobile/tenant/home']}>
        <MobileLayout />
      </MemoryRouter>
    );
    
    expect(getByText('寓见·安心住')).toBeInTheDocument();
  });

  it('should display correct title for sales mode', () => {
    const { getByText } = render(
      <MemoryRouter initialEntries={['/mobile/sales/home']}>
        <MobileLayout />
      </MemoryRouter>
    );
    
    expect(getByText('销售效能通')).toBeInTheDocument();
  });

  it('should display correct title for admin mode', () => {
    const { getByText } = render(
      <MemoryRouter initialEntries={['/mobile/admin/home']}>
        <MobileLayout />
      </MemoryRouter>
    );
    
    expect(getByText('商家管理后台')).toBeInTheDocument();
  });
});
