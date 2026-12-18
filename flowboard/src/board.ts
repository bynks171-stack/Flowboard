export type ColumnId = 'todo' | 'doing' | 'done';
export const COLUMNS: ColumnId[] = ['todo', 'doing', 'done'];
export interface Task {
  id: string;
  title: string;
  description: string;
  column: ColumnId;
  createdAt: string;
}

export interface BoardState {
  tasks: Task[];
}

export const STORAGE_KEY = 'kanban-board-v1';

export function isTask(value: unknown): value is Task {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const t = value as Record<string, unknown>;

  return typeof t.id === 'string'
    && typeof t.title === 'string'
    && t.title.trim().length > 0
    && typeof t.description === 'string'
    && COLUMNS.includes(t.column as ColumnId)
    && typeof t.createdAt === 'string';
}

export function loadBoard(storage: Pick<Storage, 'getItem'>): BoardState {
  try {
    const raw = storage.getItem(STORAGE_KEY);

    if (!raw) {
      return { tasks: [] };
    }

    const data: unknown = JSON.parse(raw);

    if (
      !data
      || typeof data !== 'object'
      || !('tasks' in data)
      || !Array.isArray(data.tasks)
      || !data.tasks.every(isTask)
    ) {
      return { tasks: [] };
    }

    return { tasks: data.tasks };
  } catch {
    return { tasks: [] };
  }
}

export function saveBoard(storage: Pick<Storage, 'setItem'>, state: BoardState): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function addTask(
  state: BoardState,
  title: string,
  description = '',
  column: ColumnId = 'todo',
  id = crypto.randomUUID()
): BoardState {
  const clean = title.trim();

  if (!clean || clean.length > 100) {
    throw new Error('Title must contain 1 to 100 characters.');
  }

  if (description.length > 500) {
    throw new Error('Description must be 500 characters or fewer.');
  }

  return {
    tasks: [
      ...state.tasks,
      {
        id,
        title: clean,
        description: description.trim(),
        column,
        createdAt: new Date().toISOString(),
      },
    ],
  };
}

export function moveTask(state: BoardState, id: string, column: ColumnId): BoardState {
  if (!COLUMNS.includes(column)) {
    throw new Error('Invalid column.');
  }

  return {
    tasks: state.tasks.map(
      task => task.id === id ? { ...task, column } : task
    ),
  };
}

export function deleteTask(state: BoardState, id: string): BoardState {
  return { tasks: state.tasks.filter(task => task.id !== id) };
}

export function editTask(
  state: BoardState,
  id: string,
  title: string,
  description: string
): BoardState {
  const clean = title.trim();

  if (!clean || clean.length > 100 || description.length > 500) {
    throw new Error('Check title and description lengths.');
  }

  return {
    tasks: state.tasks.map(
      task =>
        task.id === id
          ? { ...task, title: clean, description: description.trim() }
          : task
    ),
  };
}
