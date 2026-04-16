const todoForm = document.getElementById('todoForm');
const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');
const todoCount = document.getElementById('todoCount');
const clearCompletedBtn = document.getElementById('clearCompleted');
const filterButtons = document.querySelectorAll('.filter-btn');

let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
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
          ? '还没有已完成的事项'
          : currentFilter === 'active'
            ? '所有任务都完成啦！'
            : '还没有待办事项，添加一个吧！'
      }</div>
    `;
    todoList.appendChild(empty);
  } else {
    filtered.forEach(todo => {
      todoList.appendChild(createTodoElement(todo));
    });
  }

  const activeCount = todos.filter(t => !t.completed).length;
  todoCount.textContent = `${activeCount} 个待办事项`;

  const hasCompleted = todos.some(t => t.completed);
  clearCompletedBtn.style.display = hasCompleted ? 'block' : 'none';
}

function addTodo(text) {
  const todo = {
    id: Date.now().toString(),
    text: text.trim(),
    completed: false,
  };
  todos.unshift(todo);
  saveTodos();
  renderTodos();
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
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
  todos = todos.filter(t => !t.completed);
  saveTodos();
  renderTodos();
});

renderTodos();
