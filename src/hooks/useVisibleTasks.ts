import { useMemo } from 'react';
import { useTaskState } from '../state/TaskStateProvider';
import type { Task } from '../types';

export function useVisibleTasks(search: string): Task[] {

  //get the tasks and filters from the task state based on the context provided by TaskStateProvider
  const { tasks, filters } = useTaskState();

  //useMemo is used to memoize the filtered and sorted tasks based on the current tasks, filters, and search string
  //this ensures that the computation is only performed when the dependencies change, improving performance

  return useMemo(() => tasks
    .filter((task) => filters.status === 'all' || (filters.status === 'active' ? !task.completed : task.completed))
    .filter((task) => filters.projectId === 'all' || task.projectId === filters.projectId)
    .filter((task) => task.title.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()))
    .sort((a, b) => Number(a.completed) - Number(b.completed) || a.dueDate.localeCompare(b.dueDate)),
  [tasks, filters.status, filters.projectId, search]);
}
