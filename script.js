document.addEventListener('DOMContentLoaded', () => {
    // Select DOM elements
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const pendingCount = document.getElementById('pendingCount');
    const clearCompletedBtn = document.getElementById('clearCompletedBtn');

    // State: Array of task objects
    // Each task: { id: number, text: string, completed: boolean }
    let tasks = [];

    /**
     * Renders the tasks array to the DOM.
     * Uses document.createElement() as requested.
     */
    function renderTasks() {
        // Clear current list
        taskList.innerHTML = '';

        tasks.forEach(task => {
            // Create list item
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.dataset.id = task.id;

            // Create checkbox
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'task-checkbox';
            checkbox.checked = task.completed;
            checkbox.ariaLabel = 'Mark as completed';

            // Create text span
            const span = document.createElement('span');
            span.className = 'task-text';
            span.textContent = task.text;

            // Create delete button
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.ariaLabel = 'Delete task';
            deleteBtn.innerHTML = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" class="delete-icon" xmlns="http://www.w3.org/2000/svg">
                    <path d="M6 18L18 6M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            `;

            // Append elements to li
            li.appendChild(checkbox);
            li.appendChild(span);
            li.appendChild(deleteBtn);

            // Append li to ul
            taskList.appendChild(li);
        });

        updateStats();
    }

    /**
     * Updates the pending tasks counter
     */
    function updateStats() {
        const pending = tasks.filter(t => !t.completed).length;
        pendingCount.textContent = `${pending} task${pending !== 1 ? 's' : ''} left`;
    }

    /**
     * Adds a new task to the array and re-renders
     */
    function addTask() {
        const text = taskInput.value.trim();
        
        // Validation: Prevent empty tasks
        if (text === '') {
            shakeInput();
            return;
        }

        const newTask = {
            id: Date.now(),
            text: text,
            completed: false
        };

        tasks.push(newTask);
        taskInput.value = '';
        renderTasks();
        taskInput.focus();
    }

    /**
     * Visual feedback for invalid input
     */
    function shakeInput() {
        taskInput.classList.add('shake');
        // We'd need to define @keyframes shake in CSS or just handle it here. 
        // For simplicity, let's just create a temporary invalid style
        taskInput.style.borderColor = 'var(--danger)';
        setTimeout(() => {
            taskInput.style.borderColor = '';
            taskInput.classList.remove('shake');
        }, 500);
    }

    /**
     * Event Listeners
     */

    // Add Task Button Click
    addTaskBtn.addEventListener('click', addTask);

    // Enter Key in Input
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    // Clear Completed Button
    clearCompletedBtn.addEventListener('click', () => {
        tasks = tasks.filter(task => !task.completed);
        renderTasks();
    });

    // Event Delegation: Handle clicks on Delete and Checkbox
    taskList.addEventListener('click', (e) => {
        // Find the closest parent li to know which task it is
        const li = e.target.closest('.task-item');
        if (!li) return;

        const id = Number(li.dataset.id);

        // Handle Delete Button Click
        if (e.target.closest('.delete-btn')) {
            // Animation for delete
            li.style.animation = 'slideOut 0.3s forwards';
            li.addEventListener('animationend', () => {
                tasks = tasks.filter(t => t.id !== id);
                renderTasks();
            });
            return;
        }

        // Handle Checkbox Toggle
        // Note: 'change' event propagates for input type=checkbox, but click capture works too
        // Check input directly to avoid double toggling if clicking the input itself matches both logic? 
        // Actually, let's use the 'change' or just check target.
    });
    
    // Better delegation for checkboxes using 'change' event
    taskList.addEventListener('change', (e) => {
        if (e.target.classList.contains('task-checkbox')) {
             const li = e.target.closest('.task-item');
             const id = Number(li.dataset.id);
             
             // Toggle state
             const task = tasks.find(t => t.id === id);
             if (task) {
                 task.completed = e.target.checked;
                 // Toggle class immediately for responsiveness without full re-render (optional optimization, but renderTasks is safer)
                 // But simply calling renderTasks() is fine for this scale and ensures sync.
                 // However, we can just toggle the class in DOM for animation smoothness?
                 // Let's just re-render to strictly follow state->UI sync pattern.
                 renderTasks();
             }
        }
    });

    // Initialize
    renderTasks();
});
