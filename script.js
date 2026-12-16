const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const dateInput = document.getElementById("dateInput");
const taskList = document.getElementById("taskList");
const submitBtn = document.getElementById("submitBtn");
const cancelEdit = document.getElementById("cancelEdit");
const themeToggle = document.getElementById("themeToggle");
const searchInput = document.getElementById("searchInput");

let tasks = JSON.parse(localStorage.getItem("tasklyTasks")) || [];
let currentFilter = "all";
let editingId = null;

// Today's date
const today = new Date();

document.getElementById("todayLabel").textContent =
    today.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric"
    });

// Save tasks
function saveTasks() {
    localStorage.setItem("tasklyTasks", JSON.stringify(tasks));
}

// Theme
const savedTheme = localStorage.getItem("tasklyTheme") || "light";

if (savedTheme === "dark") {
    document.body.classList.add("dark");
}

updateThemeButton();

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    const theme = document.body.classList.contains("dark")
        ? "dark"
        : "light";

    localStorage.setItem("tasklyTheme", theme);
    updateThemeButton();
});

function updateThemeButton() {
    themeToggle.textContent =
        document.body.classList.contains("dark") ? "☀" : "☾";
}

// Add or update task
taskForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const name = taskInput.value.trim();

    if (!name) return;

    if (editingId !== null) {
        tasks = tasks.map(task =>
            task.id === editingId
                ? {
                    ...task,
                    name,
                    priority: priorityInput.value,
                    date: dateInput.value
                }
                : task
        );

        editingId = null;
    } else {
        const newTask = {
            id: Date.now(),
            name,
            priority: priorityInput.value,
            date: dateInput.value,
            completed: false
        };

        tasks.unshift(newTask);
    }

    saveTasks();
    taskForm.reset();
    priorityInput.value = "Medium";
    submitBtn.innerHTML = "<span>＋</span> Add Task";
    cancelEdit.hidden = true;

    renderTasks();
});

// Cancel editing
cancelEdit.addEventListener("click", () => {
    editingId = null;
    taskForm.reset();
    priorityInput.value = "Medium";
    submitBtn.innerHTML = "<span>＋</span> Add Task";
    cancelEdit.hidden = true;
});

// Edit task
function editTask(id) {
    const task = tasks.find(t => t.id === id);

    if (!task) return;

    editingId = id;
    taskInput.value = task.name;
    priorityInput.value = task.priority;
    dateInput.value = task.date;

    submitBtn.innerHTML = "✓ Update Task";
    cancelEdit.hidden = false;

    taskInput.focus();
    document.querySelector(".task-panel").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// Delete task
function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    tasks = tasks.filter(task => task.id !== id);

    if (editingId === id) {
        editingId = null;
        taskForm.reset();
        submitBtn.innerHTML = "<span>＋</span> Add Task";
        cancelEdit.hidden = true;
    }

    saveTasks();
    renderTasks();
}

// Complete task
function toggleTask(id) {
    tasks = tasks.map(task =>
        task.id === id
            ? { ...task, completed: !task.completed }
            : task
    );

    saveTasks();
    renderTasks();
}

// Format date
function formatDate(date) {
    if (!date) return "No due date";

    const d = new Date(date + "T00:00:00");

    return d.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

// Filters
document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");
        currentFilter = button.dataset.filter;

        renderTasks();
    });
});

// Search
searchInput.addEventListener("input", renderTasks);

// Render tasks
function renderTasks() {

    const completed = tasks.filter(task => task.completed).length;
    const pending = tasks.length - completed;

    const percentage = tasks.length
        ? Math.round((completed / tasks.length) * 100)
        : 0;

    document.getElementById("totalTasks").textContent = tasks.length;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("progressValue").textContent = percentage + "%";

    document.getElementById("progressFill").style.width =
        percentage + "%";

    document.getElementById("progressText").textContent =
        `${completed} of ${tasks.length} completed`;

    document.getElementById("taskCount").textContent = tasks.length;

    document.getElementById("allCount").textContent = tasks.length;
    document.getElementById("filterPending").textContent = pending;
    document.getElementById("filterCompleted").textContent = completed;

    const searchTerm = searchInput.value.toLowerCase().trim();

    let filteredTasks = tasks.filter(task => {
        if (currentFilter === "pending" && task.completed) return false;
        if (currentFilter === "completed" && !task.completed) return false;

        return task.name.toLowerCase().includes(searchTerm);
    });

    taskList.innerHTML = "";

    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">✧</div>
                <h3>No tasks found!</h3>
                <p>Add a new task and make today productive.</p>
            </div>
        `;
        return;
    }

    filteredTasks.forEach(task => {

        const item = document.createElement("div");
        item.className = "task-item";

        if (task.completed) {
            item.classList.add("completed");
        }

        const check = document.createElement("input");
        check.type = "checkbox";
        check.className = "task-check";
        check.checked = task.completed;
        check.setAttribute("aria-label", "Mark task completed");
        check.addEventListener("change", () => toggleTask(task.id));

        const content = document.createElement("div");
        content.className = "task-content";

        const name = document.createElement("p");
        name.className = "task-name";
        name.textContent = task.name;

        const meta = document.createElement("div");
        meta.className = "task-meta";

        const priority = document.createElement("span");
        priority.className = `priority ${task.priority}`;
        priority.textContent = task.priority;

        const date = document.createElement("span");
        date.className = "task-date";
        date.textContent = "◷ " + formatDate(task.date);

        meta.append(priority, date);
        content.append(name, meta);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const edit = document.createElement("button");
        edit.className = "action-btn";
        edit.textContent = "✎";
        edit.title = "Edit task";
        edit.setAttribute("aria-label", "Edit task");
        edit.addEventListener("click", () => editTask(task.id));

        const remove = document.createElement("button");
        remove.className = "action-btn delete-btn";
        remove.textContent = "✕";
        remove.title = "Delete task";
        remove.setAttribute("aria-label", "Delete task");
        remove.addEventListener("click", () => deleteTask(task.id));

        actions.append(edit, remove);
        item.append(check, content, actions);

        taskList.appendChild(item);
    });
}

// Initial display
renderTasks();