import { act, createElement, StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Member, Project } from '../types';

const mockApi = vi.hoisted(() => ({
  fetchMembers: vi.fn<() => Promise<Member[]>>(),
  fetchProjects: vi.fn<() => Promise<Project[]>>(),
}));
vi.mock('../api/mockApi', () => mockApi);

import { useReferenceData } from './useReferenceData';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const members: Member[] = [{ id: 'm1', name: 'Nour Hassan' }];
const projects: Project[] = [{ id: 'p1', name: 'Mobile App' }];
let host: HTMLDivElement;
let root: Root;

function Probe() {
  const { state, retry } = useReferenceData();
  return createElement('div', null,
    createElement('output', { 'data-testid': 'reference-status' }, state.status),
    state.status === 'error' ? createElement('p', null, state.message) : null,
    createElement('button', { onClick: retry }, 'Retry'),
  );
}
async function flushPromises(): Promise<void> {
  await act(async () => { await new Promise((resolve) => window.setTimeout(resolve, 0)); });
}

beforeEach(() => {
  mockApi.fetchMembers.mockReset().mockResolvedValue(members);
  mockApi.fetchProjects.mockReset().mockResolvedValue(projects);
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe('useReferenceData', () => {
  it('shares the startup request in Strict Mode and recovers after a failure', async () => {
    let rejectFirstMembers: (error: Error) => void = () => undefined;
    const firstMembersRequest = new Promise<Member[]>((_resolve, reject) => { rejectFirstMembers = reject; });
    mockApi.fetchMembers.mockReturnValueOnce(firstMembersRequest).mockResolvedValue(members);

    await act(async () => { root.render(createElement(StrictMode, null, createElement(Probe))); });
    expect(host.querySelector('[data-testid="reference-status"]')?.textContent).toBe('loading');
    expect(mockApi.fetchMembers).toHaveBeenCalledTimes(1);
    expect(mockApi.fetchProjects).toHaveBeenCalledTimes(1);

    const retryButton = host.querySelector<HTMLButtonElement>('button');
    if (!retryButton) throw new Error('Retry control was not rendered.');
    await act(async () => retryButton.click());
    expect(mockApi.fetchMembers).toHaveBeenCalledTimes(1);
    expect(mockApi.fetchProjects).toHaveBeenCalledTimes(1);

    await act(async () => { rejectFirstMembers(new Error('Network error: please try again.')); await Promise.resolve(); });
    await flushPromises();
    expect(host.querySelector('[data-testid="reference-status"]')?.textContent).toBe('error');
    expect(host.textContent).toContain('Network error: please try again.');

    await act(async () => retryButton.click());
    await flushPromises();
    expect(host.querySelector('[data-testid="reference-status"]')?.textContent).toBe('ready');
    expect(mockApi.fetchMembers).toHaveBeenCalledTimes(2);
    expect(mockApi.fetchProjects).toHaveBeenCalledTimes(2);
  });
});
