// Todo App Class
class TodoApp {
    constructor() {
        this.todos = this.loadTodos();
        this.currentFilter = 'all';
        this.searchTerm = '';
        
        // DOM Elements
        this.todoForm = document.getElementById('todoForm');
        this.todoInput = document.getElementById('todoInput');
        this.prioritySelect = document.getElementById('prioritySelect');
        this.todoList = document.getElementById('todoList');
        this.emptyState = document.getElementById('emptyState');
        this.totalTasksEl = document.getElementById('totalTasks');
        this.completedTasksEl = document.getElementById('completedTasks');
        this.pendingTasksEl = document.getElementById('pendingTasks');
        this.searchInput = document.getElementById('searchInput');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.clearCompletedBtn = document.getElementById('clearCompleted');
        this.markAllBtn = document.getElementById('markAllComplete');
        this.toast = document.getElementById('toast');
        
        this.init();
    }
    
    // Initialize the app
    init() {
        this.render();
        this.attachEventListeners();
    }
    
    // Attach all event listeners
    attachEventListeners() {
        // Form submit
        this.todoForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTodo();
        });
        
        // Search input
        this.searchInput.addEventListener('input', (e) => {
            this.searchTerm = e.target.value.toLowerCase();
            this.render();
        });
        
        // Filter buttons
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentFilter = btn.dataset.filter;
                this.render();
            });
        });
        
        // Clear completed
        this.clearCompletedBtn.addEventListener('click', () => {
            this.clearCompleted();
        });
        
        // Mark all complete
        this.markAllBtn.addEventListener('click', () => {
            this.markAllComplete();
        });
    }
    
    // Load todos from localStorage
    loadTodos() {
        const saved = localStorage.getItem('todos');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                return [];
            }
        }
        return [];
    }
    
    // Save todos to localStorage
    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
        this.updateStats();
    }
    
    // Add new todo
    addTodo() {
        const text = this.todoInput.value.trim();
        if (!text) return;
        
        const todo = {
            id: Date.now(),
            text: text,
            priority: this.prioritySelect.value,
            completed: false,
            createdAt: new Date().toLocaleString(),
            completedAt: null
        };
        
        this.todos.unshift(todo);
        this.saveTodos();
        this.render();
        this.todoInput.value = '';
        this.showToast('✅ Task added successfully!');
    }
    
    // Toggle todo completion
    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            todo.completedAt = todo.completed ? new Date().toLocaleString() : null;
            this.saveTodos();
            this.render();
            this.showToast(todo.completed ? '✅ Task completed!' : '🔄 Task reopened!');
        }
    }
    
    // Edit todo
    editTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (!todo) return;
        
        const newText = prompt('Edit task:', todo.text);
        if (newText && newText.trim()) {
            todo.text = newText.trim();
            this.saveTodos();
            this.render();
            this.showToast('✏️ Task updated!');
        }
    }
    
    // Delete todo
    deleteTodo(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.todos = this.todos.filter(t => t.id !== id);
            this.saveTodos();
            this.render();
            this.showToast('🗑️ Task deleted!');
        }
    }
    
    // Clear completed todos
    clearCompleted() {
        const completedCount = this.todos.filter(t => t.completed).length;
        if (completedCount === 0) {
            this.showToast('No completed tasks to clear!');
            return;
        }
        
        if (confirm(`Clear ${completedCount} completed task(s)?`)) {
            this.todos = this.todos.filter(t => !t.completed);
            this.saveTodos();
            this.render();
            this.showToast('🧹 Cleared completed tasks!');
        }
    }
    
    // Mark all todos as complete
    markAllComplete() {
        const incompleteCount = this.todos.filter(t => !t.completed).length;
        if (incompleteCount === 0) {
            this.showToast('All tasks are already completed!');
            return;
        }
        
        this.todos.forEach(todo => {
            if (!todo.completed) {
                todo.completed = true;
                todo.completedAt = new Date().toLocaleString();
            }
        });
        this.saveTodos();
        this.render();
        this.showToast('✅ All tasks marked as complete!');
    }
    
    // Filter todos based on current filter and search
    getFilteredTodos() {
        let filtered = this.todos;
        
        // Apply filter
        if (this.currentFilter === 'active') {
            filtered = filtered.filter(todo => !todo.completed);
        } else if (this.currentFilter === 'completed') {
            filtered = filtered.filter(todo => todo.completed);
        }
        
        // Apply search
        if (this.searchTerm) {
            filtered = filtered.filter(todo => 
                todo.text.toLowerCase().includes(this.searchTerm)
            );
        }
        
        return filtered;
    }
    
    // Update statistics
    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(t => t.completed).length;
        const pending = total - completed;
        
        this.totalTasksEl.textContent = total;
        this.completedTasksEl.textContent = completed;
        this.pendingTasksEl.textContent = pending;
    }
    
    // Show toast notification
    showToast(message) {
        this.toast.textContent = message;
        this.toast.classList.add('show');
        
        setTimeout(() => {
            this.toast.classList.remove('show');
        }, 3000);
    }
    
    // Render todos
    render() {
        const filteredTodos = this.getFilteredTodos();
        
        if (filteredTodos.length === 0) {
            this.todoList.innerHTML = '';
            this.emptyState.style.display = 'block';
        } else {
            this.emptyState.style.display = 'none';
            
            this.todoList.innerHTML = filteredTodos.map(todo => `
                <div class="todo-item ${todo.priority} ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                    <input 
                        type="checkbox" 
                        class="todo-checkbox" 
                        ${todo.completed ? 'checked' : ''}
                        onchange="app.toggleTodo(${todo.id})"
                    >
                    <div class="todo-content">
                        <div class="todo-text">${this.escapeHtml(todo.text)}</div>
                        <div class="todo-meta">
                            <span class="priority-badge ${todo.priority}">${todo.priority}</span>
                            <span class="todo-date">
                                📅 ${todo.completed ? 'Completed: ' + todo.completedAt : 'Created: ' + todo.createdAt}
                            </span>
                        </div>
                    </div>
                    <div class="todo-actions">
                        <button class="todo-btn edit" onclick="app.editTodo(${todo.id})" ${todo.completed ? 'disabled' : ''}>
                            ✏️
                        </button>
                        <button class="todo-btn delete" onclick="app.deleteTodo(${todo.id})">
                            🗑️
                        </button>
                    </div>
                </div>
            `).join('');
        }
        
        this.updateStats();
    }
    
    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the app
const app = new TodoApp();