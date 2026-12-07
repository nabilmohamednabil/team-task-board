import { useCallback, useMemo } from 'react';
import { TaskForm } from './components/TaskForm';
import { TaskItem } from './components/TaskItem';
import { TaskSummary } from './components/TaskSummary';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import { useReferenceData } from './hooks/useReferenceData';
import { useVisibleTasks } from './hooks/useVisibleTasks';
import { useTaskActions, useTaskState } from './state/TaskStateProvider';

function Board() {
  const { state, retry } = useReferenceData();
  if (state.status === 'loading')
    return <main className="status-screen">
      <div className="spinner" />
      <h1>
        Loading your team board
      </h1>
      <p>
        Fetching projects and teammates…
      </p>
  </main>;
  if (state.status === 'error')
    return <main className="status-screen error-screen">
      <div className="status-icon">!</div>
      <h1>Could not load the board</h1>
      <p role="alert">{state.message}</p>
      <button className="primary-button" onClick={retry}>Retry</button>
    </main>;
  //Passing members and projects as props to the ReadyBoard component
  return <ReadyBoard members={state.members} projects={state.projects} />;
}

function ReadyBoard({ members, projects }: { members: import('./types').Member[]; projects: import('./types').Project[] }) {

  //getting tasks and filters from the state using useTaskState hook and actions using useTaskActions hook
  const { tasks, filters } = useTaskState();
  const { setFilter, toggleTask, updateTask, deleteTask } = useTaskActions();


  const debouncedSearch = useDebouncedValue(filters.search, 300);
  const visibleTasks = useVisibleTasks(debouncedSearch);

  //useMemo is used to create a map of project names for quick lookup based on project ID
  const projectNames = useMemo(() => new Map(projects.map((project) => [project.id, project.name])), [projects]);

  /*
  useCallback is used to memoize the callback functions for toggling, updating, and deleting tasks
  this prevents unnecessary re-renders of child components that depend on these functions
   the dependencies of these callbacks are the corresponding actions from useTaskActions
   */
  const onToggle = useCallback((id: string) => toggleTask(id), [toggleTask]);
  const onUpdate = useCallback((id: string, changes: Parameters<typeof updateTask>[1]) => updateTask(id, changes), [updateTask]);
  const onDelete = useCallback((id: string) => deleteTask(id), [deleteTask]);

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Team Task Board home">
          <span className="brand-mark">T</span>
          <span>teamboard</span>
        </a>

        <div className="topbar-right">
          <span className="workspace-pill">
            <span className="workspace-dot" />
            Product team
          </span>
          <div className="avatar" aria-label="Your profile">A</div>
        </div>
      </header>

      <section className="page-heading" id="top">
        <div>
          <div className="eyebrow">WORKSPACE / TASKS</div>
          <h1>Team task board</h1>
          <p>Add one task at a time.</p>
        </div>

        <div className="date-chip">
          <span className="date-icon">▦</span>
          {new Intl.DateTimeFormat(undefined, {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          }).format(new Date())}
        </div>
      </section>

      <TaskSummary />

      <section className="panel create-panel">
        <div className="section-heading">
          <div>
            <div className="section-kicker">GET IT ON THE BOARD</div>
            <h2>Create a task</h2>
          </div>
          <span className="section-icon">✳</span>
        </div>
        {/* Rendering the TaskForm component and passing projects and members as props */}
        <TaskForm projects={projects} members={members} />
      </section>

      <section className="board-section">
        <div className="board-heading">
          <div>
            <div className="section-kicker">YOUR WORKSPACE</div>
            <h2>
              Tasks <span className="task-count">{tasks.length}</span>
            </h2>
          </div>

          <div className="filters">
            <div className="search-wrap">
              <span aria-hidden="true">⌕</span>
              <label className="sr-only" htmlFor="task-search">Search tasks</label>
              <input
                id="task-search"
                value={filters.search}
                onChange={(event) => setFilter({ search: event.target.value })}
                placeholder="Search tasks"
              />
            </div>

            <label className="sr-only" htmlFor="project-filter">
              Filter by project
            </label>
            <select
              id="project-filter"
              value={filters.projectId}
              onChange={(event) => setFilter({ projectId: event.target.value })}
            >
              <option value="all">All projects</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="status-tabs" role="group" aria-label="Filter tasks by status">
          {(['all', 'active', 'completed'] as const).map((status) => (
            <button
              key={status}
              className={filters.status === status ? 'selected' : ''}
              onClick={() => setFilter({ status })}
            >
              {status[0].toUpperCase() + status.slice(1)}
              {status === 'all' && <span>{tasks.length}</span>}
            </button>
          ))}
        </div>

        <div className="task-list">
          {visibleTasks.length > 0 ? (
            visibleTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                projectName={projectNames.get(task.projectId) ?? 'Unknown project'}
                members={members}
                onToggle={onToggle}
                onUpdate={onUpdate}
                onDelete={onDelete}
              />
            ))
          ) : (
            <div className="empty-state">
              <div className="empty-icon">✓</div>
              <h3>No tasks here yet</h3>
              <p>Try a different filter or add a task to get started.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default function App() {
  return <Board />;
}
