import { useTaskSummary } from '../hooks/useTaskSummary';

export function TaskSummary() {
  const summary = useTaskSummary();
  return <section className="summary" aria-label="Task summary">
    <div><strong>{summary.total}</strong><span>Total tasks</span></div>
    <div><strong>{summary.completed}</strong><span>Completed</span></div>
    <div><strong>{summary.overdue}</strong><span>Overdue</span></div>
  </section>;
}
