import { beforeEach, describe, expect, it } from 'vitest';
import { isTaskArray, loadTaskState } from './storage';
import { sampleTasks } from '../data/sampleTasks';

describe('task storage validation', () => {
  beforeEach(() => localStorage.clear());
  it('accepts a valid task array', () => { expect(isTaskArray(sampleTasks)).toBe(true); });
  it('falls back to samples for invalid JSON', () => {
    localStorage.setItem('team-task-board-v1', '{broken');
    expect(loadTaskState().tasks).toEqual(sampleTasks);
  });
  it('rejects the wrong shape and falls back safely', () => {
    expect(isTaskArray({ tasks: sampleTasks })).toBe(false);
    localStorage.setItem('team-task-board-v1', JSON.stringify({ tasks: [{ id: 2 }], filters: {} }));
    expect(loadTaskState().tasks).toEqual(sampleTasks);
  });
});
