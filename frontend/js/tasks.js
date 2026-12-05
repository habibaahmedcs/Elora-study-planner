/* ============================================================
   Tasks
   ============================================================ */
const HOUR_MS = 60 * 60 * 1000;

let tasks = load('myTasks', []);
if (!Array.isArray(tasks)) tasks = [];

tasks.forEach(task => {
    const left = task.time - Date.now();
    if (task.reminded3h === undefined) task.reminded3h = left <= 3 * HOUR_MS;
    if (task.reminded1h === undefined) task.reminded1h = left <= HOUR_MS;
});
save('myTasks', tasks);

const taskForm = document.getElementById('taskForm');
const taskSubmitBtn = document.getElementById('taskSubmitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
let editingTaskId = null;

function toLocalInput(ms) {
    const d = new Date(ms);
    return `${dateKey(d)}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function startEditTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task || !taskForm) return;
    editingTaskId = id;
    document.getElementById('taskName').value = task.name;
    document.getElementById('taskTime').value = toLocalInput(task.time);
    document.getElementById('taskPriority').value = task.priority || 'medium';
    document.getElementById('taskCategory').value = task.category || 'other';
    if (taskSubmitBtn) taskSubmitBtn.textContent = 'Save Changes';
    if (cancelEditBtn) cancelEditBtn.style.display = 'inline-block';
    location.hash = '#task';
    window.scrollTo(0, 0);
}

function stopEditing() {
    editingTaskId = null;
    if (taskForm) taskForm.reset();
    if (taskSubmitBtn) taskSubmitBtn.textContent = 'Add Task';
    if (cancelEditBtn) cancelEditBtn.style.display = 'none';
}

if (cancelEditBtn) cancelEditBtn.addEventListener('click', stopEditing);

if (taskForm) {
    taskForm.addEventListener('submit', function (e) {
        e.preventDefault();
        askNotificationPermission();

        const taskName = document.getElementById('taskName').value.trim();
        const taskTime = document.getElementById('taskTime').value;
        const taskPriority = document.getElementById('taskPriority').value;
        const taskCategory = document.getElementById('taskCategory').value;

        if (!taskName) return;

        const timeMs = new Date(taskTime).getTime();
        if (isNaN(timeMs)) return;

        if (editingTaskId !== null) {
            tasks = tasks.map(t => t.id === editingTaskId ? {
                ...t,
                name: taskName,
                time: timeMs,
                priority: taskPriority,
                category: taskCategory,
                notified: false,
                reminded3h: timeMs - Date.now() <= 3 * HOUR_MS,
                reminded1h: timeMs - Date.now() <= HOUR_MS
            } : t);
            save('myTasks', tasks);
            stopEditing();
            renderTasksList();
            return;
        }

        tasks.push({
            id: Date.now(),
            name: taskName,
            time: timeMs,
            priority: taskPriority,
            category: taskCategory,
            completed: false,
            notified: false,
            reminded3h: timeMs - Date.now() <= 3 * HOUR_MS,
            reminded1h: timeMs - Date.now() <= HOUR_MS
        });
        save('myTasks', tasks);
        renderTasksList();
        this.reset();
    });
}

function renderTasksList() {
    const tasksListEl = document.getElementById('tasksList');
    const completedTasksListEl = document.getElementById('completedTasksList');

    if (!tasksListEl) return;

    const activeTasks = tasks
        .filter(task => !task.completed)
        .sort((a, b) => a.time - b.time);

    const completedTasks = tasks
        .filter(task => task.completed)
        .sort((a, b) => b.time - a.time);

    if (activeTasks.length === 0) {
        tasksListEl.innerHTML = '<p>No tasks added yet. Add some above!</p>';
    } else {
        tasksListEl.innerHTML = activeTasks.map(task => createTaskCard(task, false)).join('');
    }

    if (completedTasksListEl) {
        if (completedTasks.length === 0) {
            completedTasksListEl.innerHTML = '<p>No completed tasks yet.</p>';
        } else {
            completedTasksListEl.innerHTML = completedTasks.map(task => createTaskCard(task, true)).join('');
        }
    }

    renderCalendar();
    renderProgress();
    renderDashboard();
}

function createTaskCard(task, isCompleted) {
    const formattedDate = new Date(task.time).toLocaleString();
    const priority = task.priority || 'medium';
    const category = task.category || 'other';

    return `
        <div class="task-item" style="${isCompleted ? 'opacity: 0.7;' : ''}">
            <div class="task-details">
                <strong style="${isCompleted ? 'text-decoration: line-through;' : ''}">${esc(task.name)}</strong>
                <div class="task-info">
                    <span class="priority priority-${esc(priority)}">${esc(priority.toUpperCase())}</span>
                    <span class="category">${esc(category.toUpperCase())}</span>
                </div>
                <small>⌛︎ ${formattedDate}</small>
            </div>
            <div style="display: flex; gap: 5px; align-items: center;">
                ${!isCompleted ? `<button type="button" class="edit-btn" data-action="edit-task" data-id="${task.id}">Edit</button>` : ''}
                ${!isCompleted ? `<button type="button" class="done-btn" data-action="complete-task" data-id="${task.id}" style="padding: 4px 10px; border-radius: 5px; font-size: 13px; font-weight: bold; background-color: #c5e8c8; border: 2px solid #c5e8c8; color: #205b29; cursor: pointer;">Done</button>` : ''}
                <button type="button" class="delete-btn" data-action="delete-task" data-id="${task.id}">Delete</button>
            </div>
        </div>
    `;
}

function completeTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, completed: true };
        }
        return task;
    });
    save('myTasks', tasks);
    renderTasksList();
}

function deleteTask(id) {
    if (editingTaskId === id) stopEditing();
    tasks = tasks.filter(task => task.id !== id);
    save('myTasks', tasks);
    renderTasksList();
}

setInterval(() => {
    const currentTime = Date.now();
    let changed = false;

    tasks.forEach(task => {
        if (task.completed) return;

        if (!task.notified && currentTime >= task.time) {
            task.notified = true;
            task.reminded3h = true;
            task.reminded1h = true;
            changed = true;
            ringAlarm({
                title: 'Task Due Now',
                message: task.name,
                taskId: task.id
            });
        } else if (!task.notified && !task.reminded1h && currentTime >= task.time - HOUR_MS) {
            task.reminded1h = true;
            task.reminded3h = true;
            changed = true;
            ringAlarm({
                title: '1 Hour Left',
                message: task.name,
                taskId: task.id
            });
        } else if (!task.notified && !task.reminded3h && currentTime >= task.time - 3 * HOUR_MS) {
            task.reminded3h = true;
            changed = true;
            ringAlarm({
                title: '3 Hours Left',
                message: task.name,
                taskId: task.id
            });
        }
    });

    if (changed) {
        save('myTasks', tasks);
    }
}, 1000);
