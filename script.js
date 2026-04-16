const todoForm = document.getElementById('todoForm');
const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');
const todoCount = document.getElementById('todoCount');
const clearCompletedBtn = document.getElementById('clearCompleted');
const filterButtons = document.querySelectorAll('.filter-btn');
const weekDays = document.getElementById('weekDays');
const weekRangeText = document.getElementById('weekRangeText');
const prevWeekBtn = document.getElementById('prevWeekBtn');
const nextWeekBtn = document.getElementById('nextWeekBtn');

function loadTodos() {
  try {
    const raw = localStorage.getItem('todos');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    localStorage.removeItem('todos');
    return [];
  }
}

let todos = loadTodos();
let currentFilter = 'all';
let selectedDate = getDateKey(new Date());
let currentWeekStart = getMonday(new Date());

function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function getMonday(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatWeekRange(startDate) {
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 6);
  const startMonth = startDate.getMonth() + 1;
  const startDay = startDate.getDate();
  const endMonth = endDate.getMonth() + 1;
  const endDay = endDate.getDate();
  return `${startMonth}/${startDay} - ${endMonth}/${endDay}`;
}

function renderWeekCalendar() {
  weekDays.innerHTML = '';
  const labels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

  for (let i = 0; i < 7; i += 1) {
    const dayDate = new Date(currentWeekStart);
    dayDate.setDate(currentWeekStart.getDate() + i);
    const dateKey = getDateKey(dayDate);

    const dayBtn = document.createElement('button');
    dayBtn.type = 'button';
    dayBtn.className = `day-btn${dateKey === selectedDate ? ' active' : ''}`;

    const dayCount = todos.filter((todo) => todo.date === dateKey && !todo.completed).length;
    dayBtn.innerHTML = `
      <span class="day-label">${labels[i]}</span>
      <span class="day-number">${dayDate.getDate()}</span>
      <span class="day-count">${dayCount}项</span>
    `;

    dayBtn.addEventListener('click', () => {
      selectedDate = dateKey;
      renderWeekCalendar();
      renderTodos();
    });

    weekDays.appendChild(dayBtn);
  }

  weekRangeText.textContent = formatWeekRange(currentWeekStart);
}

function createTodoElement(todo) {
  const li = document.createElement('li');
  li.className = 'todo-item';
  li.dataset.id = todo.id;

  const checkbox = document.createElement('div');
  checkbox.className = `todo-checkbox${todo.completed ? ' checked' : ''}`;
  checkbox.addEventListener('click', () => toggleTodo(todo.id));

  const text = document.createElement('span');
  text.className = `todo-text${todo.completed ? ' completed' : ''}`;
  text.textContent = todo.text;

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete-btn';
  deleteBtn.textContent = '×';
  deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

  li.append(checkbox, text, deleteBtn);
  return li;
}

function renderTodos() {
  todoList.innerHTML = '';

  const filtered = todos.filter(todo => {
    if (todo.date !== selectedDate) return false;
    if (currentFilter === 'active') return !todo.completed;
    if (currentFilter === 'completed') return todo.completed;
    return true;
  });

  if (filtered.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.innerHTML = `
      <div class="icon">${currentFilter === 'completed' ? '🎉' : '📋'}</div>
      <div class="text">${
        currentFilter === 'completed'
          ? '当天还没有已完成事项'
          : currentFilter === 'active'
            ? '当天任务都完成啦！'
            : '这一天还没有待办事项，添加一个吧！'
      }</div>
    `;
    todoList.appendChild(empty);
  } else {
    filtered.forEach(todo => {
      todoList.appendChild(createTodoElement(todo));
    });
  }

  const activeCount = todos.filter(t => t.date === selectedDate && !t.completed).length;
  todoCount.textContent = `${activeCount} 个待办事项（当天）`;

  const hasCompleted = todos.some(t => t.date === selectedDate && t.completed);
  clearCompletedBtn.style.display = hasCompleted ? 'block' : 'none';
}

function addTodo(text) {
  const todo = {
    id: Date.now().toString(),
    text: text.trim(),
    completed: false,
    date: selectedDate,
  };
  todos.unshift(todo);
  saveTodos();
  renderWeekCalendar();
  renderTodos();
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
    renderWeekCalendar();
    renderTodos();
  }
}

function deleteTodo(id) {
  const item = todoList.querySelector(`[data-id="${id}"]`);
  if (item) {
    item.classList.add('removing');
    item.addEventListener('animationend', () => {
      todos = todos.filter(t => t.id !== id);
      saveTodos();
      renderWeekCalendar();
      renderTodos();
    });
  }
}

todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (text) {
    addTodo(text);
    todoInput.value = '';
    todoInput.focus();
  }
});

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTodos();
  });
});

clearCompletedBtn.addEventListener('click', () => {
  todos = todos.filter(t => !(t.date === selectedDate && t.completed));
  saveTodos();
  renderWeekCalendar();
  renderTodos();
});

prevWeekBtn.addEventListener('click', () => {
  currentWeekStart.setDate(currentWeekStart.getDate() - 7);
  renderWeekCalendar();
});

nextWeekBtn.addEventListener('click', () => {
  currentWeekStart.setDate(currentWeekStart.getDate() + 7);
  renderWeekCalendar();
});

todos = todos.map((todo) => ({
  ...todo,
  date: todo.date || getDateKey(new Date()),
}));

if (!todos.some((todo) => todo.date === selectedDate)) {
  selectedDate = getDateKey(new Date());
}

currentWeekStart = getMonday(parseDateKey(selectedDate));
renderWeekCalendar();
renderTodos();
