import {
  COLUMNS,
  addTask,
  deleteTask,
  editTask,
  loadBoard,
  moveTask,
  saveBoard,
  type BoardState,
  type ColumnId,
} from './board.js';

let state: BoardState = loadBoard(localStorage);
const byId = <T extends HTMLElement>(id: string): T => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing element: ${id}`);
  return element as T;
};
const dialog = byId<HTMLDialogElement>('task-dialog');
const form = byId<HTMLFormElement>('task-form');
const titleInput = byId<HTMLInputElement>('task-title');
const descInput = byId<HTMLTextAreaElement>('task-description');
const columnInput = byId<HTMLSelectElement>('task-column');
const editingInput = byId<HTMLInputElement>('editing-id');
const notice = byId<HTMLElement>('notice');

function persist(next: BoardState): void {
  state = next;
  try {
    saveBoard(localStorage, state);
    notice.textContent = '';
  } catch {
    notice.textContent =
      'Browser storage is unavailable. Changes may not persist.';
  }

  render();
}
function openForm(taskId?: string): void {
  const task = state.tasks.find(item => item.id === taskId);
  editingInput.value = task?.id ?? '';
  titleInput.value = task?.title ?? '';
  descInput.value = task?.description ?? '';
  columnInput.value = task?.column ?? 'todo';
  byId<HTMLElement>('dialog-heading').textContent = task ? 'Edit task' : 'New task';
  dialog.showModal();
  titleInput.focus();
}
function makeButton(label: string, handler: () => void, className = ''): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.className = className;
  button.addEventListener('click', handler);
  return button;
}
function render(): void {
  for (const column of COLUMNS) {
    const list = byId<HTMLElement>(`list-${column}`);
    list.replaceChildren();
    const tasks = state.tasks.filter(task => task.column === column);
    byId<HTMLElement>(`count-${column}`).textContent = String(tasks.length);

    if (!tasks.length) {
      const empty = document.createElement('p');
      empty.className = 'empty';
      empty.textContent = 'Drop tasks here';
      list.append(empty);
    }

    for (const task of tasks) {
      const card = document.createElement('article');
      card.className = 'card';
      card.draggable = true;
      card.dataset.id = task.id;
      card.addEventListener('dragstart', event => {
        event.dataTransfer?.setData('text/plain', task.id);
        if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
        card.classList.add('dragging');
      });
      card.addEventListener('dragend', () => card.classList.remove('dragging'));
      const heading = document.createElement('h3');
      heading.textContent = task.title;
      card.append(heading);

      if (task.description) {
        const desc = document.createElement('p');
        desc.textContent = task.description;
        card.append(desc);
      }

      const actions = document.createElement('div');
      actions.className = 'card-actions';
      actions.append(makeButton('Edit', () => openForm(task.id)));
      actions.append(makeButton('Delete', () => {
        if (confirm(`Delete "${task.title}"?`)) persist(deleteTask(state, task.id));
      }, 'danger'));
      const selector = document.createElement('select');
      selector.setAttribute(
        'aria-label',
        `Move ${task.title} to column`
      );

      for (const col of COLUMNS) {
        const option = document.createElement('option');
        option.value = col;
        option.textContent = (
          { todo: 'To Do', doing: 'In Progress', done: 'Done' }
          as Record<ColumnId, string>
        )[col];
        option.selected = col === task.column;
        selector.append(option);
      }

      selector.addEventListener(
        'change',
        () => persist(moveTask(state, task.id, selector.value as ColumnId))
      );
      actions.append(selector);
      card.append(actions);
      list.append(card);
    }
  }

  byId<HTMLElement>('total').textContent = String(state.tasks.length);
}

for (const column of COLUMNS) {
  const list = byId<HTMLElement>(`list-${column}`);

  list.addEventListener('dragover', event => {
    event.preventDefault();
    list.classList.add('drop-target');
  });

  list.addEventListener('dragleave', event => {
    if (!list.contains(event.relatedTarget as Node)) {
      list.classList.remove('drop-target');
    }
  });

  list.addEventListener('drop', event => {
    event.preventDefault();
    list.classList.remove('drop-target');
    const id = event.dataTransfer?.getData('text/plain');

    if (id && state.tasks.some(task => task.id === id)) {
      persist(moveTask(state, id, column));
    }
  });
}

byId<HTMLButtonElement>('add-task').addEventListener('click', () => openForm());
byId<HTMLButtonElement>('cancel-task').addEventListener(
  'click',
  () => dialog.close()
);

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const next = editingInput.value
      ? editTask(state, editingInput.value, titleInput.value, descInput.value)
      : addTask(state, titleInput.value, descInput.value, columnInput.value as ColumnId);
    persist(next);
    dialog.close();
  } catch (error) {
    byId<HTMLElement>('form-error').textContent = String(error);
  }
});

render();
