(function () {
  const taskInput = document.getElementById("taskInput");
  const addButton = document.getElementById("addButton");
  const taskList = document.getElementById("taskList");
  const clearAllBtn = document.getElementById("clearAllBtn");
  const counterSpan = document.getElementById("counter");

  let tasks = [];

  function renderTasks() {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
      const emptyLi = document.createElement("li");
      emptyLi.className = "empty-message";
      emptyLi.textContent = " no tasks — add one above";
      taskList.appendChild(emptyLi);
    } else {
      tasks.forEach((task, index) => {
        const li = document.createElement("li");
        if (task.completed) {
          li.classList.add("completed");
        }

        const textSpan = document.createElement("span");
        textSpan.className = "task-text";
        textSpan.textContent = task.text;
        textSpan.addEventListener("click", (e) => {
          e.stopPropagation();
          toggleCompleted(index);
        });

        const editBtn = document.createElement("button");
        editBtn.className = "task-btn edit-btn";
        editBtn.innerHTML = "✎";
        editBtn.setAttribute("aria-label", "Edit task");
        editBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          editTask(index);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "task-btn delete-btn";
        deleteBtn.innerHTML = "🗑";
        deleteBtn.setAttribute("aria-label", "Delete task");
        deleteBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          deleteTask(index);
        });

        li.appendChild(textSpan);
        li.appendChild(editBtn);
        li.appendChild(deleteBtn);
        taskList.appendChild(li);
      });
    }

    counterSpan.textContent = `${tasks.length} task${tasks.length !== 1 ? "s" : ""}`;

    localStorage.setItem("taskManagerTasks", JSON.stringify(tasks));
  }

  function toggleCompleted(index) {
    if (index >= 0 && index < tasks.length) {
      tasks[index].completed = !tasks[index].completed;
      renderTasks();
    }
  }

  function deleteTask(index) {
    if (index >= 0 && index < tasks.length) {
      tasks.splice(index, 1);
      renderTasks();
    }
  }

  function editTask(index) {
    const task = tasks[index];
    if (!task) return;

    const newText = prompt("Edit task:", task.text);

    if (newText !== null) {
      const trimmed = newText.trim();
      if (trimmed === "") {
        alert("Task cannot be empty.");
        return;
      }
      tasks[index].text = trimmed;
      renderTasks();
    }
  }

  function addNewTask() {
    const rawText = taskInput.value;
    const trimmed = rawText.trim();

    if (trimmed === "") {
      alert("Please enter a task.");
      return;
    }

    tasks.push({
      text: trimmed,
      completed: false,
    });

    // clear input
    taskInput.value = "";

    renderTasks();
    taskInput.focus();
  }

  //  clear all
  function clearAllTasks() {
    if (tasks.length === 0) return;
    if (confirm("Delete all tasks? This cannot be undone.")) {
      tasks = [];
      renderTasks();
      taskInput.focus();
    }
  }

  function loadFromStorage() {
    const stored = localStorage.getItem("taskManagerTasks");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          tasks = parsed
            .filter(
              (item) =>
                typeof item === "object" &&
                item !== null &&
                typeof item.text === "string" &&
                typeof item.completed === "boolean",
            )
            .map((item) => ({
              text: item.text,
              completed: item.completed,
            }));
        } else {
          tasks = [];
        }
      } catch (e) {
        tasks = [];
      }
    } else {
      tasks = [];
    }

    if (tasks.length === 0) {
      tasks = [
        { text: "write documentation", completed: false },
        { text: "review pull request", completed: true },
        { text: "plan weekly sync", completed: false },
      ];
    }

    renderTasks();
  }

  addButton.addEventListener("click", addNewTask);

  taskInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addNewTask();
    }
  });

  clearAllBtn.addEventListener("click", clearAllTasks);

  loadFromStorage();
})();
