import type { NewTask, Priority } from '../types';
export interface TaskActions {
  addTask: (task: NewTask) => void;
  toggleTask: (id: string) => void;
  updateTask: (id: string, changes: { assigneeId?: string | null; priority?: Priority }) => void;
  deleteTask: (id: string) => void;
  setFilter: (filters: { status?: 'all' | 'active' | 'completed'; projectId?: string; search?: string }) => void;
}
