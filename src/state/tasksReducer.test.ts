import { describe, expect, it } from 'vitest';
import { tasksReducer, type TaskState } from './tasksReducer';
import { initialFilters } from './storage';
import { sampleTasks } from '../data/sampleTasks';

describe('tasksReducer', () => {
  it('handles every action immutably', () => {
    const original: TaskState = { tasks: sampleTasks.map((task) => ({ ...task })), filters: { ...initialFilters } };
    const add = tasksReducer(original, { type: 'ADD_TASK', task: { id: 'new', title: 'Write tests', projectId: 'p1', assigneeId: null, priority: 'high', dueDate: '2027-01-01', completed: false } });
    expect(add.tasks).toHaveLength(5);
    expect(original.tasks).toHaveLength(4);
    expect(add.tasks).not.toBe(original.tasks);
    const toggle = tasksReducer(original, { type: 'TOGGLE_TASK', id: 's1' });
    expect(toggle.tasks[0]?.completed).toBe(true);
    expect(original.tasks[0]?.completed).toBe(false);
    const update = tasksReducer(original, { type: 'UPDATE_TASK', id: 's1', changes: { priority: 'low', assigneeId: 'm3' } });
    expect(update.tasks[0]).toMatchObject({ priority: 'low', assigneeId: 'm3' });
    const remove = tasksReducer(original, { type: 'DELETE_TASK', id: 's1' });
    expect(remove.tasks.some((task) => task.id === 's1')).toBe(false);
    const filter = tasksReducer(original, { type: 'SET_FILTER', filters: { search: 'docs', status: 'active' } });
    expect(filter.filters).toEqual({ ...initialFilters, search: 'docs', status: 'active' });
    expect(original.filters).toEqual(initialFilters);
    expect(original.tasks).toEqual(sampleTasks);
  });
});
