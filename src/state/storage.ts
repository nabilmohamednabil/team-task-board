import type { Task } from '../types';
import { sampleTasks } from '../data/sampleTasks';

export interface TaskFilters {
  status: 'all' | 'active' | 'completed';
  projectId: string;
  search: string;
}
export interface PersistedTaskState { tasks: Task[]; filters: TaskFilters; }
export const initialFilters: TaskFilters = { status: 'all', projectId: 'all', search: '' };
const STORAGE_KEY = 'team-task-board-v1';

function isPriority(value: unknown): value is Task['priority'] {
  return value === 'low' || value === 'medium' || value === 'high';
}
function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) return false;
  const task = value as Record<string, unknown>;
  return typeof task.id === 'string' && typeof task.title === 'string' &&
    typeof task.projectId === 'string' && (typeof task.assigneeId === 'string' || task.assigneeId === null) &&
    isPriority(task.priority) && typeof task.dueDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(task.dueDate) && typeof task.completed === 'boolean';
}
export function isTaskArray(value: unknown): value is Task[] {
  return Array.isArray(value) && value.every(isTask);
}
function isFilters(value: unknown): value is TaskFilters {
  if (typeof value !== 'object' || value === null) return false;
  const filters = value as Record<string, unknown>;
  return (filters.status === 'all' || filters.status === 'active' || filters.status === 'completed') &&
    typeof filters.projectId === 'string' && typeof filters.search === 'string';
}
export function loadTaskState(): PersistedTaskState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return { tasks: sampleTasks, filters: initialFilters };
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === 'object' && parsed !== null) {
      const stored = parsed as Record<string, unknown>;
      if (isTaskArray(stored.tasks) && isFilters(stored.filters)) return { tasks: stored.tasks, filters: stored.filters };
      if (isTaskArray(parsed)) return { tasks: parsed, filters: initialFilters };
    }
  } catch { /* Unavailable or corrupt storage uses the safe sample state. */ }
  return { tasks: sampleTasks, filters: initialFilters };
}
export function saveTaskState(state: PersistedTaskState): void {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* Storage may be disabled or full. */ }
}
