import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchMembers, fetchProjects } from '../api/mockApi';
import type { Member, Project } from '../types';

export type ReferenceDataState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; members: Member[]; projects: Project[] };

export function useReferenceData(): { state: ReferenceDataState; retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<ReferenceDataState>({ status: 'loading' });
  const pendingRequest = useRef<Promise<[Member[], Project[]]> | null>(null);
  const sequence = useRef(0);
  const retry = useCallback(() => {
    if (pendingRequest.current !== null) return;
    setState({ status: 'loading' });
    setAttempt((value) => value + 1);
  }, []);

  useEffect(() => {
    const request = pendingRequest.current ?? (pendingRequest.current = Promise.all([fetchMembers(), fetchProjects()]));
    const requestId = ++sequence.current;
    let active = true;
    void request
      .then(([members, projects]) => {
        if (active && sequence.current === requestId) setState({ status: 'ready', members, projects });
      })
      .catch((error: unknown) => {
        if (active && sequence.current === requestId) setState({ status: 'error', message: error instanceof Error ? error.message : 'Unable to load reference data.' });
      })
      .finally(() => {
        if (sequence.current === requestId) pendingRequest.current = null;
      });
    return () => { active = false; sequence.current += 1; };
  }, [attempt]);
  return { state, retry };
}
