import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { NewTask, Priority } from '../types';
import { saveTaskState } from './storage';
import { initializeTaskState, tasksReducer, type TaskState } from './tasksReducer';

type TaskActions = {
  addTask: (task: NewTask) => void;
  toggleTask: (id: string) => void;
  updateTask: (id: string, changes: { assigneeId?: string | null; priority?: Priority }) => void;
  deleteTask: (id: string) => void;
  setFilter: (filters: { status?: 'all' | 'active' | 'completed'; projectId?: string; search?: string }) => void;
};
const StateContext = createContext<TaskState | null>(null);
const ActionsContext = createContext<TaskActions | null>(null);

/*
TaskStateProvider and React context let nested components get task state and actions
without passing them down through every intermediate component. That’s often called avoiding prop drilling.
In this app, a component can call useTaskState() or useTaskActions() to access them directly.
Components that need other values—such as members or projects—still receive those through props where the app passes them.
 */
export function TaskStateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(tasksReducer, undefined, initializeTaskState);
  const addTask = useCallback((task: NewTask) => {
    dispatch({ type: 'ADD_TASK', task: { ...task, id: crypto.randomUUID(), completed: false } });
  }, []);
  const toggleTask = useCallback((id: string) => dispatch({ type: 'TOGGLE_TASK', id }), []);
  const updateTask = useCallback((id: string, changes: { assigneeId?: string | null; priority?: Priority }) => dispatch({ type: 'UPDATE_TASK', id, changes }), []);
  const deleteTask = useCallback((id: string) => dispatch({ type: 'DELETE_TASK', id }), []);
  const setFilter = useCallback((filters: { status?: 'all' | 'active' | 'completed'; projectId?: string; search?: string }) => dispatch({ type: 'SET_FILTER', filters }), []);
  const actions = useMemo(() => ({ addTask, toggleTask, updateTask, deleteTask, setFilter }), [addTask, toggleTask, updateTask, deleteTask, setFilter]);
  useEffect(() => { saveTaskState(state); }, [state]);
  return <StateContext.Provider value={state}>
    <ActionsContext.Provider value={actions}>{children}</ActionsContext.Provider>
  </StateContext.Provider>;
}

export function useTaskState() {
  const state = useContext(StateContext);
  if (state === null) throw new Error('useTaskState must be used within TaskStateProvider');
  return state;
}
export function useTaskActions(): TaskActions {
  const actions = useContext(ActionsContext);
  if (actions === null) throw new Error('useTaskActions must be used within TaskStateProvider');
  return actions;
}
