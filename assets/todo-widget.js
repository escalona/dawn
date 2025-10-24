class TodoWidget extends HTMLElement {
  constructor() {
    super();

    this.storageKey = `todo-widget-${this.id}`;
    this.maxItems = parseInt(this.dataset.maxItems) || 20;
    this.todos = this.loadTodos();

    this.input = this.querySelector('.todo-widget__input');
    this.addButton = this.querySelector('.todo-widget__add-button');
    this.list = this.querySelector('.todo-widget__list');
    this.emptyState = this.querySelector('.todo-widget__empty-state');
  }

  connectedCallback() {
    this.setupEventListeners();
    this.render();
  }

  setupEventListeners() {
    // Add todo on button click
    this.addButton.addEventListener('click', () => this.addTodo());

    // Add todo on Enter key
    this.input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.addTodo();
      }
    });

    // Handle clicks on the list (event delegation)
    this.list.addEventListener('click', (e) => {
      const item = e.target.closest('.todo-widget__item');
      if (!item) return;

      const id = item.dataset.id;

      // Handle checkbox toggle
      if (e.target.classList.contains('todo-widget__checkbox')) {
        this.toggleTodo(id);
      }

      // Handle delete button
      if (e.target.classList.contains('todo-widget__delete-button')) {
        this.deleteTodo(id);
      }
    });
  }

  addTodo() {
    const text = this.input.value.trim();

    if (!text) {
      this.input.focus();
      return;
    }

    if (this.todos.length >= this.maxItems) {
      alert(`Maximum ${this.maxItems} items allowed`);
      return;
    }

    const todo = {
      id: Date.now().toString(),
      text: text,
      completed: false,
      createdAt: new Date().toISOString()
    };

    this.todos.unshift(todo);
    this.saveTodos();
    this.render();

    // Clear input and focus for next entry
    this.input.value = '';
    this.input.focus();
  }

  toggleTodo(id) {
    const todo = this.todos.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      this.saveTodos();
      this.render();
    }
  }

  deleteTodo(id) {
    this.todos = this.todos.filter(t => t.id !== id);
    this.saveTodos();
    this.render();
  }

  render() {
    if (this.todos.length === 0) {
      this.emptyState.style.display = 'block';

      // Remove all todo items
      const items = this.list.querySelectorAll('.todo-widget__item');
      items.forEach(item => item.remove());

      return;
    }

    this.emptyState.style.display = 'none';

    // Clear existing items
    const items = this.list.querySelectorAll('.todo-widget__item');
    items.forEach(item => item.remove());

    // Render todos
    this.todos.forEach(todo => {
      const li = this.createTodoElement(todo);
      this.list.appendChild(li);
    });
  }

  createTodoElement(todo) {
    const li = document.createElement('li');
    li.className = `todo-widget__item${todo.completed ? ' todo-widget__item--completed' : ''}`;
    li.dataset.id = todo.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-widget__checkbox';
    checkbox.checked = todo.completed;
    checkbox.setAttribute('aria-label', `Mark "${todo.text}" as ${todo.completed ? 'incomplete' : 'complete'}`);

    const text = document.createElement('span');
    text.className = 'todo-widget__text';
    text.textContent = todo.text;

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'todo-widget__delete-button';
    deleteButton.textContent = 'Delete';
    deleteButton.setAttribute('aria-label', `Delete "${todo.text}"`);

    li.appendChild(checkbox);
    li.appendChild(text);
    li.appendChild(deleteButton);

    return li;
  }

  loadTodos() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading todos:', error);
      return [];
    }
  }

  saveTodos() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.todos));
    } catch (error) {
      console.error('Error saving todos:', error);
    }
  }
}

customElements.define('todo-widget', TodoWidget);
