import type { NewTask, Task } from '../types';
import type { TaskFilters } from './storage';
import { loadTaskState } from './storage';

export interface TaskState { tasks: Task[]; filters: TaskFilters; }
export type TaskAction =
  | { type: 'ADD_TASK'; task: Task }
  | { type: 'TOGGLE_TASK'; id: string }
  | { type: 'UPDATE_TASK'; id: string; changes: Partial<Pick<NewTask, 'assigneeId' | 'priority'>> }
  | { type: 'DELETE_TASK'; id: string }
  | { type: 'SET_FILTER'; filters: Partial<TaskFilters> };

export function initializeTaskState(): TaskState { return loadTaskState(); }
export function tasksReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case 'ADD_TASK': return { ...state, tasks: [...state.tasks, action.task] };
    case 'TOGGLE_TASK': return { ...state, tasks: state.tasks.map((task) => task.id === action.id ? { ...task, completed: !task.completed } : task) };
    case 'UPDATE_TASK': return { ...state, tasks: state.tasks.map((task) => task.id === action.id ? { ...task, ...action.changes } : task) };
    case 'DELETE_TASK': return { ...state, tasks: state.tasks.filter((task) => task.id !== action.id) };
    case 'SET_FILTER': return { ...state, filters: { ...state.filters, ...action.filters } };
    default: { const exhaustive: never = action; return exhaustive; }
  }
}
