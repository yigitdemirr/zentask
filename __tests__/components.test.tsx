import { render } from '@testing-library/react-native';
import { PriorityBadge } from '@/components/PriorityBadge';
import { EmptyState } from '@/components/EmptyState';

describe('PriorityBadge', () => {
  it('shows the correct label for each priority', () => {
    const high = render(<PriorityBadge priority="high" />);
    expect(high.getByText('High')).toBeTruthy();

    const low = render(<PriorityBadge priority="low" />);
    expect(low.getByText('Low')).toBeTruthy();
  });
});

describe('EmptyState', () => {
  it('renders the title and subtitle', () => {
    const { getByText } = render(
      <EmptyState title="All clear" subtitle="Add your first task." />,
    );
    expect(getByText('All clear')).toBeTruthy();
    expect(getByText('Add your first task.')).toBeTruthy();
  });

  it('renders without a subtitle', () => {
    const { getByText, queryByText } = render(<EmptyState title="Nothing here" />);
    expect(getByText('Nothing here')).toBeTruthy();
    expect(queryByText('Add your first task.')).toBeNull();
  });
});
