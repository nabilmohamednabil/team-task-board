import { useState, type FormEvent } from 'react';
import type { Member, NewTask, Priority, Project } from '../types';
import { useTaskActions } from '../state/TaskStateProvider';

interface Props {
  projects: Project[];
  members: Member[];
}
interface Values { title: string;
  projectId: string;
  assigneeId: string;
  priority: Priority | '';
  dueDate: string;
}

type FieldErrors = Partial<Record<keyof Values, string>>;

function today(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function validate(values: Values): FieldErrors {
  const errors: FieldErrors = {};
  const title = values.title.trim();
  if (title.length < 3 || title.length > 80) errors.title = 'Title must be 3 to 80 characters.';
  if (!values.projectId) errors.projectId = 'Choose a project.';
  if (!values.priority) errors.priority = 'Choose a priority.';
  if (!values.dueDate) errors.dueDate = 'Choose a due date.';
  else if (values.dueDate < today()) errors.dueDate = 'Due date cannot be in the past.';
  return errors;
}

const emptyValues: Values = { title: '',
  projectId: '',
  assigneeId: '',
  priority: ''
  , dueDate: ''
};

export function TaskForm({ projects, members }: Props) {

  const { addTask } = useTaskActions();
  const [values, setValues] = useState<Values>(emptyValues);

  const errors = validate(values);

  const update =
      (field: keyof Values, value: string) =>
          setValues((current) => ({ ...current, [field]: value }));

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const currentErrors = validate(values);
    if (Object.keys(currentErrors).length > 0 || !values.priority) return;
    const task: NewTask = { title: values.title.trim(), projectId: values.projectId, assigneeId: values.assigneeId || null, priority: values.priority, dueDate: values.dueDate };
    addTask(task);
    setValues(emptyValues);
  }
  return <form className="task-form" onSubmit={submit} noValidate>
    <div className="field title-field">
      <label htmlFor="task-title">
        Task title
      </label>
      <input id="task-title" value={values.title}
             onChange={(event) => update('title', event.target.value)}
             placeholder="What needs to get done?" maxLength={80}
             aria-invalid={Boolean(errors.title)}
             aria-describedby={errors.title ? 'title-error' : undefined} />
      {errors.title && <small className="field-error" id="title-error">{errors.title}</small>}
    </div>
    <div className="field">
      <label htmlFor="task-project">
        Project
      </label>
      <select id="task-project"
              value={values.projectId} onChange={(event) => update('projectId', event.target.value)}
              aria-invalid={Boolean(errors.projectId)}>
        <option value="">
          Choose project
        </option>
        {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
      </select>{errors.projectId && <small className="field-error">{errors.projectId}</small>}
    </div>
    <div className="field">
      <label htmlFor="task-assignee">
        Assignee
      </label>
      <select id="task-assignee" value={values.assigneeId}
              onChange={(event) => update('assigneeId', event.target.value)}>
        <option value="">
          Unassigned
        </option>{members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
      </select>
    </div>
    <div className="field">
      <label htmlFor="task-priority">
        Priority
      </label>
      <select id="task-priority" value={values.priority}
              onChange={(event) => update('priority', event.target.value)}
              aria-invalid={Boolean(errors.priority)}>
        <option value="">
          Choose priority
        </option>
        <option value="low">
          Low
        </option>
        <option value="medium">
          Medium
        </option>
        <option value="high">
          High
        </option>
      </select>
      {errors.priority && <small className="field-error">{errors.priority}</small>}
    </div>
    <div className="field">
      <label htmlFor="task-due-date">
        Due date
      </label>
      <input id="task-due-date" type="date"
             min={today()} value={values.dueDate}
             onChange={(event) => update('dueDate', event.target.value)}
             aria-invalid={Boolean(errors.dueDate)}
      />
      {errors.dueDate && <small className="field-error">{errors.dueDate}</small>}
    </div>
    <button className="primary-button add-button"
            type="submit"
            disabled={Object.keys(errors).length > 0}>
      Add task
      <span aria-hidden="true">
        +
      </span>
    </button>
  </form>;
}
