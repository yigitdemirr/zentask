import { fireEvent, render } from '@testing-library/react-native';
import { TaskForm } from '@/components/TaskForm';

describe('TaskForm', () => {
  it('shows a validation error when submitting an empty title', () => {
    const onSubmit = jest.fn();
    const { getByText } = render(<TaskForm submitLabel="Add task" onSubmit={onSubmit} />);

    fireEvent.press(getByText('Add task'));

    expect(getByText('Title is required')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('calls onSubmit with the typed title and selected priority', () => {
    const onSubmit = jest.fn();
    const { getByText, getByPlaceholderText } = render(
      <TaskForm submitLabel="Add task" onSubmit={onSubmit} />,
    );

    fireEvent.changeText(getByPlaceholderText('What needs doing?'), 'Write report');
    fireEvent.press(getByText('High')); // pick high priority
    fireEvent.press(getByText('Add task'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Write report', priority: 'high' }),
    );
  });
});
