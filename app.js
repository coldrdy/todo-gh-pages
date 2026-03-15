(function () {
  "use strict";

  const STORAGE_KEY = "todo-app-tasks";
  let todos = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  let currentFilter = "all";

  const form = document.getElementById("todo-form");
  const input = document.getElementById("todo-input");
  const list = document.getElementById("todo-list");
  const countEl = document.getElementById("task-count");
  const filterBtns = document.querySelectorAll(".filter-btn");

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function filtered() {
    if (currentFilter === "active") return todos.filter((t) => !t.done);
    if (currentFilter === "completed") return todos.filter((t) => t.done);
    return todos;
  }

  function render() {
    const items = filtered();
    list.innerHTML = "";

    items.forEach((todo) => {
      const li = document.createElement("li");
      li.className = "todo-item" + (todo.done ? " completed" : "");

      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = todo.done;
      cb.addEventListener("change", () => toggle(todo.id));

      const span = document.createElement("span");
      span.className = "text";
      span.textContent = todo.text;
      span.addEventListener("dblclick", () => startEdit(todo.id));

      const actions = document.createElement("span");
      actions.className = "actions";

      const editBtn = document.createElement("button");
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => startEdit(todo.id));

      const delBtn = document.createElement("button");
      delBtn.className = "delete-btn";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => remove(todo.id));

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);
      li.appendChild(cb);
      li.appendChild(span);
      li.appendChild(actions);
      list.appendChild(li);
    });

    const active = todos.filter((t) => !t.done).length;
    countEl.textContent = active + " item" + (active === 1 ? "" : "s") + " left";
  }

  function add(text) {
    todos.push({ id: uid(), text: text.trim(), done: false });
    save();
    render();
  }

  function toggle(id) {
    const t = todos.find((t) => t.id === id);
    if (t) t.done = !t.done;
    save();
    render();
  }

  function remove(id) {
    todos = todos.filter((t) => t.id !== id);
    save();
    render();
  }

  function startEdit(id) {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    const li = Array.from(list.children).find((el) => {
      return el.querySelector(".text")?.textContent === todo.text;
    });
    if (!li) return;

    const span = li.querySelector(".text");
    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "edit-input";
    editInput.value = todo.text;

    span.replaceWith(editInput);
    editInput.focus();
    editInput.select();

    function commit() {
      const val = editInput.value.trim();
      if (val) {
        todo.text = val;
        save();
      }
      render();
    }

    editInput.addEventListener("blur", commit);
    editInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") editInput.blur();
      if (e.key === "Escape") {
        editInput.removeEventListener("blur", commit);
        render();
      }
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (input.value.trim()) {
      add(input.value);
      input.value = "";
    }
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      render();
    });
  });

  render();
})();
