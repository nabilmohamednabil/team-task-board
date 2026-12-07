import { act, createElement, StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Member, Project } from './types';

const mockApi = vi.hoisted(() => ({
  fetchMembers: vi.fn<() => Promise<Member[]>>(),
  fetchProjects: vi.fn<() => Promise<Project[]>>(),
}));
vi.mock('./api/mockApi', () => mockApi);

import App from './App';
import { TaskStateProvider } from './state/TaskStateProvider';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const members: Member[] = [{ id: 'm1', name: 'Nour Hassan' }];
const projects: Project[] = [{ id: 'p1', name: 'Mobile App' }, { id: 'p2', name: 'Billing Portal' }];
let host: HTMLDivElement;
let root: Root;

function changeValue(element: HTMLInputElement | HTMLSelectElement, value: string, eventName: 'input' | 'change'): void {
  const prototype = element instanceof HTMLInputElement ? HTMLInputElement.prototype : HTMLSelectElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(prototype, 'value');
  descriptor?.set?.call(element, value);
  element.dispatchEvent(new Event(eventName, { bubbles: true }));
}
function click(element: HTMLElement): void {
  element.click();
}
function findButton(label: string): HTMLButtonElement {
  const button = Array.from(host.querySelectorAll('button')).find((item) => item.textContent?.includes(label) || item.getAttribute('aria-label') === label);
  if (!button) throw new Error(`Could not find button: ${label}`);
  return button;
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
function readStoredTasks(): unknown[] {
  const saved: unknown = JSON.parse(localStorage.getItem('team-task-board-v1') ?? '{}');
  if (!isRecord(saved) || !Array.isArray(saved.tasks)) throw new Error('Persisted task list was not saved.');
  return saved.tasks;
}
function findStoredTask(titleValue: string): Record<string, unknown> | undefined {
  return readStoredTasks().find((task): task is Record<string, unknown> => isRecord(task) && task.title === titleValue);
}

beforeEach(async () => {
  localStorage.clear();
  mockApi.fetchMembers.mockReset().mockResolvedValue(members);
  mockApi.fetchProjects.mockReset().mockResolvedValue(projects);
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await act(async () => {
    root.render(createElement(StrictMode, null, createElement(TaskStateProvider, null, createElement(App))));
    await Promise.resolve();
    await Promise.resolve();
  });
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe('Team Task Board', () => {
  it('loads the board and supports create, complete, search, delete, and persistence', async () => {
    expect(host.textContent).toContain('Team task board');
    expect(mockApi.fetchMembers).toHaveBeenCalledTimes(1);
    expect(mockApi.fetchProjects).toHaveBeenCalledTimes(1);

    const title = host.querySelector<HTMLInputElement>('#task-title');
    const project = host.querySelector<HTMLSelectElement>('#task-project');
    const priority = host.querySelector<HTMLSelectElement>('#task-priority');
    const dueDate = host.querySelector<HTMLInputElement>('#task-due-date');
    if (!title || !project || !priority || !dueDate) throw new Error('Task form was not rendered.');
    const future = new Date();
    future.setDate(future.getDate() + 5);
    const dueDateValue = `${future.getFullYear()}-${String(future.getMonth() + 1).padStart(2, '0')}-${String(future.getDate()).padStart(2, '0')}`;

    await act(async () => {
      changeValue(title, 'Write release docs', 'input');
      changeValue(project, 'p1', 'change');
      changeValue(priority, 'high', 'change');
      changeValue(dueDate, dueDateValue, 'input');
    });
    const submit = findButton('Add task');
    expect(submit.disabled).toBe(false);
    await act(async () => submit.closest('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(host.textContent).toContain('Write release docs');
    expect(readStoredTasks()).toHaveLength(5);

    const checkbox = host.querySelector<HTMLInputElement>('input[aria-label="Mark Write release docs complete"]');
    if (!checkbox) throw new Error('New task completion control was not rendered.');
    await act(async () => click(checkbox));
    expect(checkbox.checked).toBe(true);
    expect(findStoredTask('Write release docs')?.completed).toBe(true);

    const search = host.querySelector<HTMLInputElement>('#task-search');
    if (!search) throw new Error('Search input was not rendered.');
    await act(async () => changeValue(search, 'no matching task', 'input'));
    await act(async () => new Promise((resolve) => window.setTimeout(resolve, 350)));
    expect(host.textContent).toContain('No tasks here yet');

    await act(async () => changeValue(search, '', 'input'));
    await act(async () => new Promise((resolve) => window.setTimeout(resolve, 350)));
    const newTaskCard = Array.from(host.querySelectorAll<HTMLElement>('.task-card')).find((card) => card.textContent?.includes('Write release docs'));
    if (!newTaskCard) throw new Error('New task card could not be restored after clearing search.');
    const deleteButton = newTaskCard.querySelector<HTMLButtonElement>('button[aria-label="Delete Write release docs"]');
    if (!deleteButton) throw new Error('Task delete control was not rendered.');
    await act(async () => click(deleteButton));
    expect(newTaskCard.textContent).toContain('Delete?');
    const confirm = Array.from(newTaskCard.querySelectorAll('button')).find((button) => button.textContent === 'Yes');
    if (!confirm) throw new Error('Delete confirmation was not rendered.');
    await act(async () => click(confirm));
    expect(host.textContent).not.toContain('Write release docs');
    expect(readStoredTasks()).toHaveLength(4);
  });
});
