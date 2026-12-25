const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const columns = document.querySelectorAll(".column");

let tasks = JSON.parse(localStorage.getItem("flowboard_tasks")) || [
  { id: "1", text: "Deploy TypeForge on GitHub Pages", status: "done" },
  { id: "2", text: "Practice HTML5 Drag & Drop API", status: "doing" },
  { id: "3", text: "Show FlowBoard in Web Tech lab", status: "todo" },
];

let draggedTaskId = null;

function saveTasks() {
  localStorage.setItem("flowboard_tasks", JSON.stringify(tasks));
}

function renderBoard() {
  ["todo", "doing", "done"].forEach((status) => {
    const list = document.getElementById(status);
    list.innerHTML = "";
    const filtered = tasks.filter((t) => t.status === status);

    document.getElementById(`count-${status}`).innerText = filtered.length;

    filtered.forEach((task) => {
      const card = document.createElement("div");
      card.className = "task-card";
      card.draggable = true;
      card.dataset.id = task.id;

      card.innerHTML = `
        <span class="task-text"></span>
        <button class="delete-btn" title="Delete task">&times;</button>
      `;
      card.querySelector(".task-text").innerText = task.text;

      // Drag events
      card.addEventListener("dragstart", () => {
        draggedTaskId = task.id;
        card.classList.add("dragging");
      });

      card.addEventListener("dragend", () => {
        draggedTaskId = null;
        card.classList.remove("dragging");
      });

      // Delete event
      card.querySelector(".delete-btn").addEventListener("click", () => {
        tasks = tasks.filter((t) => t.id !== task.id);
        saveTasks();
        renderBoard();
      });

      list.appendChild(card);
    });
  });
}

// Column drop events
columns.forEach((col) => {
  col.addEventListener("dragover", (e) => {
    e.preventDefault();
    col.classList.add("drag-over");
  });

  col.addEventListener("dragleave", () => {
    col.classList.remove("drag-over");
  });

  col.addEventListener("drop", (e) => {
    e.preventDefault();
    col.classList.remove("drag-over");

    if (!draggedTaskId) return;
    const newStatus = col.dataset.status;

    tasks = tasks.map((t) =>
      t.id === draggedTaskId ? { ...t, status: newStatus } : t
    );

    saveTasks();
    renderBoard();
  });
});

// Add new task
taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.push({
    id: Date.now().toString(),
    text,
    status: "todo",
  });

  taskInput.value = "";
  saveTasks();
  renderBoard();
});

renderBoard();