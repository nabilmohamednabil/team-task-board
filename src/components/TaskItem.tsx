import { memo, useState } from 'react';
import type { Member, Task } from '../types';
import type { TaskActions } from './types';

export interface TaskItemProps {
  task: Task;
  projectName: string;
  members: Member[];
  onToggle: (id: string) => void;
  onUpdate: TaskActions['updateTask'];
  onDelete: (id: string) => void;
}
const dateFormatter = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
function isOverdue(task: Task): boolean {
  if (task.completed) return false;
  const now = new Date();
  const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  return new Date(`${task.dueDate}T00:00:00Z`) < today;
}
function TaskItemView({ task, projectName, members, onToggle, onUpdate, onDelete }: TaskItemProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return <article className={`task-card${task.completed ? ' is-complete' : ''}`}>
    <div className="task-check">
      <input type="checkbox"
             checked={task.completed}
             onChange={() => onToggle(task.id)}
             aria-label={`Mark ${task.title} ${task.completed ? 'active' : 'complete'}`}
      />
    </div>
    <div className="task-main">
      <div className="task-title-row">
        <h3>
          {task.title}
        </h3>
        {isOverdue(task) && <span className="badge overdue">Overdue</span>}
      </div>
      <div className="task-meta"><span>{projectName}</span><span>Due {dateFormatter.format(new Date(`${task.dueDate}T00:00:00Z`))}</span></div>
    </div>
    <div className="task-controls">
      <label className="sr-only" htmlFor={`assignee-${task.id}`}>Assignee for {task.title}</label>
      <select id={`assignee-${task.id}`} value={task.assigneeId ?? ''} onChange={(event) => onUpdate(task.id, { assigneeId: event.target.value || null })}>
        <option value="">
          Unassigned
        </option>
        {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
      </select>
      <label className="sr-only" htmlFor={`priority-${task.id}`}>Priority for {task.title}</label>
      <select id={`priority-${task.id}`} value={task.priority}
              onChange={(event) => onUpdate(task.id, { priority: event.target.value as Task['priority'] })}>
        <option value="low">
          Low
        </option>
        <option value="medium">
          Medium
        </option>
        <option value="high">
          High
        </option>
      </select>
    </div>
    <div className="task-delete">
      {confirmDelete ? <>
        <span className="confirm-label">
          Delete?
        </span>
        <button className="icon-button danger"
                onClick={() => onDelete(task.id)}>
          Yes
        </button>
        <button className="icon-button"
                onClick={() => setConfirmDelete(false)}>
          Cancel
        </button></> : <button className="icon-button"
                               aria-label={`Delete ${task.title}`}
                               onClick={() => setConfirmDelete(true)}>
        Delete
        </button>
      }
    </div>
  </article>;
}
export const TaskItem = memo(TaskItemView);
