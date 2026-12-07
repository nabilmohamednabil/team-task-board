import { useMemo } from 'react';
import { useTaskState } from '../state/TaskStateProvider';

function todayAsDate(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}
export function useTaskSummary() {
  const { tasks } = useTaskState();
  return useMemo(() => {
    const today = todayAsDate();
    const completed = tasks.filter((task) => task.completed).length;
    const overdue = tasks.filter((task) => !task.completed && new Date(`${task.dueDate}T00:00:00`) < today).length;
    return { total: tasks.length, completed, overdue };
  }, [tasks]);
}
