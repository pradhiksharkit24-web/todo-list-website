
"use strict";

// Get saved tasks from browser storage
function loadTasks() {
    try {
        const savedTasks = localStorage.getItem("taskflow_tasks");

        if (!savedTasks) return [];

        const parsedTasks = JSON.parse(savedTasks);

        if (!Array.isArray(parsedTasks)) return [];

        return parsedTasks.filter(task =>
            task &&
            typeof task.name === "string" &&
            typeof task.completed === "boolean" &&
            task.id !== undefined
        );

    } catch (error) {
        console.error("Unable to load tasks:", error);
        return [];
    }
}

let tasks = loadTasks();
let currentFilter = "all";

// Display today's date
const date = new Date();

document.getElementById("todayDate").textContent =
    date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    });

// Save tasks
function saveTasks() {
    try {
        localStorage.setItem(
            "taskflow_tasks",
            JSON.stringify(tasks)
        );
    } catch (error) {
        alert("Unable to save tasks. Browser storage may be full.");
        console.error(error);
    }
}

// Add task
document.getElementById("taskForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const input = document.getElementById("taskInput");
    const taskName = input.value.trim();

    if (!taskName) {
        alert("Please enter a task!");
        return;
    }

    tasks.push({
        id: Date.now() + "-" + Math.random().toString(36).slice(2),
        name: taskName,
        completed: false
    });

    saveTasks();

    input.value = "";
    input.focus();

    renderTasks();

});

// Complete or undo a task
function toggleTask(id) {

    tasks = tasks.map(task => {

        if (task.id === id) {
            task.completed = !task.completed;
        }

        return task;

    });

    saveTasks();
    renderTasks();
}

// Delete task
function deleteTask(id) {

    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();
}

// Filter buttons
document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", function() {

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        currentFilter = this.dataset.filter;

        renderTasks();

    });

});

// Search
document.getElementById("searchInput")
    .addEventListener("input", renderTasks);

// Render tasks
function renderTasks() {

    const list = document.getElementById("taskList");

    const search = document.getElementById("searchInput")
        .value.trim().toLowerCase();

    const filteredTasks = tasks.filter(task => {

        const matchesSearch = task.name.toLowerCase().includes(search);

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "completed" && task.completed) ||
            (currentFilter === "pending" && !task.completed);

        return matchesSearch && matchesFilter;

    });

    list.innerHTML = "";

    if (filteredTasks.length === 0) {

        const empty = document.createElement("div");
        empty.className = "empty-state";

        const emoji = document.createElement("div");
        emoji.className = "emoji";
        emoji.textContent = "✦";

        const heading = document.createElement("h3");
        heading.textContent = tasks.length === 0
            ? "Your list is empty!"
            : "No matching tasks!";

        const message = document.createElement("p");
        message.textContent = tasks.length === 0
            ? "Add your first task and get started."
            : "Try another search or filter.";

        empty.append(emoji, heading, message);
        list.appendChild(empty);

    } else {

        filteredTasks.forEach(task => {

            const item = document.createElement("div");
            item.className = "task-item";

            // Left side
            const left = document.createElement("div");
            left.className = "task-left";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "task-check";
            checkbox.checked = task.completed;
            checkbox.setAttribute("aria-label", "Mark task completed");

            checkbox.addEventListener("change", () => {
                toggleTask(task.id);
            });

            const name = document.createElement("span");

            name.className = "task-name" +
                (task.completed ? " completed" : "");

            name.textContent = task.name;

            left.append(checkbox, name);

            // Right side
            const right = document.createElement("div");
            right.className = "task-right";

            const status = document.createElement("span");

            status.className = "task-status " +
                (task.completed
                    ? "status-completed"
                    : "status-pending");

            status.textContent = task.completed
                ? "Completed"
                : "Pending";

            const deleteButton = document.createElement("button");

            deleteButton.className = "delete-btn";
            deleteButton.textContent = "Delete";
            deleteButton.type = "button";

            deleteButton.addEventListener("click", () => {
                deleteTask(task.id);
            });

            right.append(status, deleteButton);

            item.append(left, right);

            list.appendChild(item);

        });

    }

    updateStats();

}

// Update statistics
function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalCount").textContent = total;

    document.getElementById("completedCount").textContent = completed;

    document.getElementById("pendingCount").textContent = pending;

    document.getElementById("sideCompleted").textContent = completed;

    document.getElementById("sidePending").textContent = pending;

    document.getElementById("progressNumber").textContent =
        percentage + "%";

    document.getElementById("progressCircle").style.setProperty(
        "--progress",
        percentage + "%"
    );

    let message = "Start adding tasks to see your progress.";

    if (total > 0 && percentage === 0) {
        message = "Your journey starts with one completed task!";
    }

    else if (percentage > 0 && percentage < 100) {
        message = "Great work! Keep going, you're doing well.";
    }

    else if (percentage === 100 && total > 0) {
        message = "Amazing! You've completed everything!";
    }

    document.getElementById("progressMessage").textContent = message;

}

// Initial loading
renderTasks();