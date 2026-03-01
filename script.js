const form = document.getElementById("form");
const input = document.getElementById("input");
const todosUL = document.getElementById("todos");
const filters = document.getElementById("filters");
const clearCompletedBtn = document.getElementById("clear-completed");
const remainingCount = document.getElementById("remaining-count");

let todos = loadTodos();
let currentFilter = "all";

renderTodos();

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) {
        return;
    }

    addTodo(text);
    input.value = "";
    input.focus();
});

todosUL.addEventListener("click", (event) => {
    const target = event.target;
    const item = target.closest("[data-id]");
    if (!item) {
        return;
    }

    const id = item.dataset.id;

    if (target.matches(".todo-toggle")) {
        toggleTodo(id);
        return;
    }

    if (target.matches(".delete-btn")) {
        deleteTodo(id);
    }
});

filters.addEventListener("click", (event) => {
    const button = event.target.closest(".filter-btn");
    if (!button) {
        return;
    }

    currentFilter = button.dataset.filter;
    updateFilterButtons();
    renderTodos();
});

clearCompletedBtn.addEventListener("click", () => {
    todos = todos.filter((todo) => !todo.completed);
    saveTodos();
    renderTodos();
});

function loadTodos() {
    try {
        const raw = localStorage.getItem("todos");
        if (!raw) {
            return [];
        }

        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            return [];
        }

        return parsed
            .filter((todo) => todo && typeof todo.text === "string")
            .map((todo) => ({
                id: String(todo.id || crypto.randomUUID()),
                text: todo.text,
                completed: Boolean(todo.completed),
            }));
    } catch {
        return [];
    }
}

function saveTodos() {
    localStorage.setItem("todos", JSON.stringify(todos));
}

function addTodo(text) {
    todos.unshift({
        id: crypto.randomUUID(),
        text,
        completed: false,
    });

    saveTodos();
    renderTodos();
}

function toggleTodo(id) {
    todos = todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    saveTodos();
    renderTodos();
}

function deleteTodo(id) {
    todos = todos.filter((todo) => todo.id !== id);
    saveTodos();
    renderTodos();
}

function getVisibleTodos() {
    if (currentFilter === "active") {
        return todos.filter((todo) => !todo.completed);
    }

    if (currentFilter === "completed") {
        return todos.filter((todo) => todo.completed);
    }

    return todos;
}

function updateFilterButtons() {
    const buttons = filters.querySelectorAll(".filter-btn");
    buttons.forEach((button) => {
        button.classList.toggle("is-active", button.dataset.filter === currentFilter);
    });
}

function renderTodos() {
    todosUL.innerHTML = "";
    const visibleTodos = getVisibleTodos();

    visibleTodos.forEach((todo) => {
        const li = document.createElement("li");
        li.className = "todo-item";
        li.dataset.id = todo.id;
        if (todo.completed) {
            li.classList.add("completed");
        }

        li.innerHTML = `
            <label class="todo-label">
                <input class="todo-toggle" type="checkbox" ${todo.completed ? "checked" : ""}>
                <span class="todo-text"></span>
            </label>
            <button class="delete-btn" type="button" aria-label="Delete todo">Delete</button>
        `;

        li.querySelector(".todo-text").textContent = todo.text;
        todosUL.appendChild(li);
    });

    const activeCount = todos.filter((todo) => !todo.completed).length;
    remainingCount.textContent = String(activeCount);
}
