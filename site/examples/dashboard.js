import '../dist/slipon.js';

const key = 'slipon:relay:1';
const byId = (id) => document.getElementById(id);
const editor = byId('editor');
const form = editor.querySelector('form');
const query = byId('query');
const filter = byId('filter');
const body = document.querySelector('[data-so-sort] tbody');
const states = Array.from(form.elements.state.options, (option) => option.value);
let editing, removed;
let tasks = [
  { title: 'Photograph the new ceramics', owner: 'Ali', state: 'In progress', hours: 6 },
  { title: 'Check keyboard navigation', owner: 'Ren', state: 'To do', hours: 2 },
  { title: 'Write the launch email', owner: 'Mara', state: 'In progress', hours: 3 },
  { title: 'Publish the stockist map', owner: 'Ren', state: 'To do', hours: 1 },
  { title: 'Order shipping labels', owner: 'Ali', state: 'Complete', hours: 1 },
  { title: 'Proof the care guide', owner: 'Mara', state: 'Complete', hours: 2 },
  { title: 'Set up the studio lights', owner: 'Ali', state: 'Complete', hours: 2 },
];

function warn() {
  byId('storage').textContent = 'Storage unavailable. Changes will be lost on reload.';
}

try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (
    Array.isArray(saved) &&
    saved.every(
      (task) =>
        typeof task?.title === 'string' &&
        typeof task.owner === 'string' &&
        states.includes(task.state) &&
        Number.isFinite(task.hours),
    )
  )
    tasks = saved;
} catch {
  warn();
}

function count(n) {
  return n + (n === 1 ? ' task' : ' tasks');
}

function applyFilters() {
  const term = query.value.toLowerCase().trim();
  let visible = 0;
  for (const row of body.rows) {
    const task = tasks[row.dataset.index];
    const matches = (task.title + ' ' + task.owner).toLowerCase().includes(term);
    row.hidden = !matches || (filter.value && task.state !== filter.value);
    if (!row.hidden) visible++;
  }
  byId('results').textContent = !tasks.length
    ? 'No tasks yet. Add a new task to get started.'
    : visible
      ? count(visible) + ' shown'
      : 'No matching tasks.';
  byId('reset').hidden = !query.value && !filter.value;
}

function reset() {
  query.value = '';
  filter.value = '';
  applyFilters();
}

function edit(index) {
  editing = index;
  const task = tasks[index];
  byId('editor-title').textContent = task ? 'Edit task' : 'New task';
  byId('remove').hidden = !task;
  form.reset();
  if (task) {
    for (const name of ['title', 'owner', 'state', 'hours']) {
      form.elements[name].value = task[name];
    }
  }
  editor.showModal();
}

function render() {
  const remaining = tasks.reduce(
    (hours, t) => (t.state === 'Complete' ? hours : hours + t.hours),
    0,
  );
  byId('summary').textContent = count(tasks.length) + ' · ' + remaining + ' h of open work';
  document.querySelectorAll('#metrics article').forEach((card, i) => {
    const n = tasks.filter((task) => task.state === states[i]).length;
    card.querySelector('p').textContent = count(n);
    const progress = card.querySelector('progress');
    progress.max = tasks.length || 1;
    progress.value = n;
  });

  // Preserve the active SlipOn sort after replacing the rows.
  const sorted = document.querySelector('[aria-sort]');
  body.replaceChildren();
  tasks.forEach((task, index) => {
    const row = body.insertRow();
    row.dataset.index = index;
    row.insertCell().textContent = task.title;
    row.insertCell().textContent = task.owner;
    const state = document.createElement('span');
    state.className = 'so-badge';
    if (task.state === 'Complete') state.dataset.tone = 'success';
    if (task.state === 'In progress') state.dataset.tone = 'info';
    state.textContent = task.state;
    row.insertCell().append(state);
    row.insertCell().textContent = task.hours;
    const button = document.createElement('button');
    button.className = 'so-outline so-small';
    button.textContent = 'Edit';
    button.setAttribute('aria-label', 'Edit ' + task.title);
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => edit(index));
    row.insertCell().append(button);
  });
  if (sorted) {
    const descending = sorted.getAttribute('aria-sort') === 'descending';
    sorted.removeAttribute('aria-sort');
    sorted.querySelector('button').click();
    if (descending) sorted.querySelector('button').click();
  }
  byId('removed').hidden = !removed;
  applyFilters();
}

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(tasks));
  } catch {
    warn();
  }
  render();
}

query.addEventListener('input', applyFilters);
filter.addEventListener('change', applyFilters);
byId('reset').addEventListener('click', () => {
  reset();
  query.focus();
});
byId('add').addEventListener('click', () => edit(tasks.length));

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const { title, owner, state, hours } = form.elements;
  tasks[editing] = {
    title: title.value.trim(),
    owner: owner.value.trim(),
    state: state.value,
    hours: hours.valueAsNumber,
  };
  editor.close();
  save();
  const row = body.querySelector('[data-index="' + editing + '"]');
  if (row.hidden) reset();
  row.querySelector('button').focus();
});
byId('remove').addEventListener('click', () => {
  removed = { index: editing, task: tasks.splice(editing, 1)[0] };
  editor.close();
  save();
  byId('undo').focus();
});
byId('undo').addEventListener('click', () => {
  tasks.splice(removed.index, 0, removed.task);
  const index = removed.index;
  removed = null;
  save();
  reset();
  body.querySelector('[data-index="' + index + '"] button').focus();
});

render();
