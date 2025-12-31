class TodoApp {
    constructor() {
        this.todos = this.loadTodos();
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.todoInput = document.getElementById('todoInput');
        this.prioritySelect = document.getElementById('prioritySelect');
        this.dueDateInput = document.getElementById('dueDateInput');
        this.addBtn = document.getElementById('addBtn');
        this.todoList = document.getElementById('todoList');
        this.filterBtns = document.querySelectorAll('.filter-btn');

        this.addBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.currentFilter = e.target.dataset.filter;
                this.filterBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.render();
            });
        });

        this.render();
    }

    addTodo() {
        const text = this.todoInput.value.trim();
        if (!text) {
            alert('タスクを入力してください');
            return;
        }

        const todo = {
            id: Date.now(),
            text: text,
            completed: false,
            priority: this.prioritySelect.value,
            dueDate: this.dueDateInput.value || null,
            createdAt: new Date().toISOString()
        };

        this.todos.push(todo);
        this.saveTodos();
        this.render();

        this.todoInput.value = '';
        this.dueDateInput.value = '';
        this.prioritySelect.value = 'medium';
    }

    deleteTodo(id) {
        if (confirm('このタスクを削除しますか？')) {
            this.todos = this.todos.filter(todo => todo.id !== id);
            this.saveTodos();
            this.render();
        }
    }

    toggleComplete(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.render();
        }
    }

    editTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (!todo) return;

        const todoItem = document.querySelector(`[data-id="${id}"]`);
        const todoContent = todoItem.querySelector('.todo-content');

        const currentText = todo.text;
        const currentPriority = todo.priority;
        const currentDueDate = todo.dueDate || '';

        todoItem.classList.add('edit-mode');
        todoContent.innerHTML = `
            <input type="text" class="edit-input" value="${currentText}" id="edit-text-${id}">
            <div style="display: flex; gap: 10px; margin-top: 5px;">
                <select id="edit-priority-${id}" style="flex: 1; padding: 8px; border-radius: 6px; border: 2px solid #667eea;">
                    <option value="low" ${currentPriority === 'low' ? 'selected' : ''}>低</option>
                    <option value="medium" ${currentPriority === 'medium' ? 'selected' : ''}>中</option>
                    <option value="high" ${currentPriority === 'high' ? 'selected' : ''}>高</option>
                </select>
                <input type="date" id="edit-date-${id}" value="${currentDueDate}" style="flex: 1; padding: 8px; border-radius: 6px; border: 2px solid #667eea;">
            </div>
        `;

        const editInput = document.getElementById(`edit-text-${id}`);
        editInput.focus();
        editInput.select();

        const saveEdit = () => {
            const newText = editInput.value.trim();
            const newPriority = document.getElementById(`edit-priority-${id}`).value;
            const newDueDate = document.getElementById(`edit-date-${id}`).value;

            if (newText) {
                todo.text = newText;
                todo.priority = newPriority;
                todo.dueDate = newDueDate || null;
                this.saveTodos();
            }
            this.render();
        };

        editInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') saveEdit();
        });

        editInput.addEventListener('blur', saveEdit);
    }

    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(todo => !todo.completed);
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            default:
                return this.todos;
        }
    }

    isOverdue(dueDate) {
        if (!dueDate) return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const due = new Date(dueDate);
        due.setHours(0, 0, 0, 0);
        return due < today;
    }

    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}/${month}/${day}`;
    }

    getPriorityText(priority) {
        const priorityMap = {
            'high': '高',
            'medium': '中',
            'low': '低'
        };
        return priorityMap[priority] || '中';
    }

    render() {
        const filteredTodos = this.getFilteredTodos();

        this.todoList.innerHTML = filteredTodos.length === 0
            ? '<li style="text-align: center; padding: 40px; color: #999;">タスクがありません</li>'
            : '';

        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item priority-${todo.priority}`;
            if (todo.completed) li.classList.add('completed');
            li.dataset.id = todo.id;

            const isOverdue = this.isOverdue(todo.dueDate) && !todo.completed;

            li.innerHTML = `
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                <div class="todo-content">
                    <div class="todo-text">${this.escapeHtml(todo.text)}</div>
                    <div class="todo-meta">
                        <span class="priority-badge priority-${todo.priority}">
                            優先度: ${this.getPriorityText(todo.priority)}
                        </span>
                        ${todo.dueDate ? `
                            <span class="due-date ${isOverdue ? 'overdue' : ''}">
                                期限: ${this.formatDate(todo.dueDate)} ${isOverdue ? '(期限切れ)' : ''}
                            </span>
                        ` : ''}
                    </div>
                </div>
                <div class="todo-actions">
                    <button class="edit-btn">編集</button>
                    <button class="delete-btn">削除</button>
                </div>
            `;

            const checkbox = li.querySelector('.todo-checkbox');
            const editBtn = li.querySelector('.edit-btn');
            const deleteBtn = li.querySelector('.delete-btn');

            checkbox.addEventListener('change', () => this.toggleComplete(todo.id));
            editBtn.addEventListener('click', () => this.editTodo(todo.id));
            deleteBtn.addEventListener('click', () => this.deleteTodo(todo.id));

            this.todoList.appendChild(li);
        });

        this.updateStats();
    }

    updateStats() {
        const totalCount = this.todos.length;
        const activeCount = this.todos.filter(t => !t.completed).length;
        const completedCount = this.todos.filter(t => t.completed).length;

        document.getElementById('totalCount').textContent = totalCount;
        document.getElementById('activeCount').textContent = activeCount;
        document.getElementById('completedCount').textContent = completedCount;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    loadTodos() {
        const stored = localStorage.getItem('todos');
        return stored ? JSON.parse(stored) : [];
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});
