// === State & Persistence ===
const STORAGE_KEY = "todo.v1";
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let filter = "all";

// === Elements ===
const listEl = document.getElementById("list");
const emptyEl = document.getElementById("empty");
const counterEl = document.getElementById("counter");
const newTaskInput = document.getElementById("newTask");
const addBtn = document.getElementById("addBtn");
const clearCompletedBtn = document.getElementById("clearCompleted");
const filterBtns = Array.from(document.querySelectorAll(".filters .chip"));

// === Helpers ===
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function render() {
  const filtered = tasks.filter(t =>
    filter === "active" ? !t.done :
    filter === "completed" ? t.done : true
  );

  listEl.innerHTML = "";
  if (filtered.length === 0) {
    emptyEl.hidden = false;
  } else {
    emptyEl.hidden = true;
    filtered.forEach(task => listEl.appendChild(renderItem(task)));
  }

  const remaining = tasks.filter(t => !t.done).length;
  counterEl.textContent = `${remaining} item${remaining !== 1 ? "s" : ""} left`;

  save();
}

function renderItem(task) {
  const li = document.createElement("li");
  li.dataset.id = task.id;

  const left = document.createElement("div");
  left.className = "item-left";

  const box = document.createElement("div");
  box.className = "checkbox" + (task.done ? " done" : "");
  box.tabIndex = 0;
  box.title = task.done ? "Mark as active" : "Mark as completed";
  box.addEventListener("click", () => toggle(task.id));
  box.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(task.id); }
  });

  const text = document.createElement("div");
  text.className = "task" + (task.done ? " done" : "");
  text.textContent = task.text;
  text.contentEditable = "false";

  left.appendChild(box);
  left.appendChild(text);

  const actions = document.createElement("div");
  actions.className = "actions";

  const editBtn = document.createElement("button");
  editBtn.className = "icon-btn";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => editTask(task.id, text, editBtn));

  const delBtn = document.createElement("button");
  delBtn.className = "icon-btn";
  delBtn.textContent = "Delete";
  delBtn.addEventListener("click", () => remove(task.id));

  actions.appendChild(editBtn);
  actions.appendChild(delBtn);

  li.appendChild(left);
  li.appendChild(actions);
  return li;
}

function addTask() {
  const txt = newTaskInput.value.trim();
  if (!txt) return;
  tasks.unshift({ id: crypto.randomUUID(), text: txt, done: false, createdAt: Date.now() });
  newTaskInput.value = "";
  render();
}

function toggle(id) {
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  t.done = !t.done;
  render();
}

function editTask(id, textEl, btn) {
  const t = tasks.find(x => x.id === id);
  if (!t) return;

  const editing = textEl.getAttribute("contenteditable") === "true";
  if (!editing) {
    textEl.setAttribute("contenteditable", "true");
    textEl.focus();
    placeCaretAtEnd(textEl);
    btn.textContent = "Save";
  } else {
    const newTxt = textEl.textContent.trim();
    if (newTxt) t.text = newTxt;
    textEl.setAttribute("contenteditable", "false");
    btn.textContent = "Edit";
    render();
  }
}

function placeCaretAtEnd(el) {
  const range = document.createRange();
  const sel = window.getSelection();
  range.selectNodeContents(el);
  range.collapse(false);
  sel.removeAllRanges();
  sel.addRange(range);
}

function remove(id) {
  tasks = tasks.filter(t => t.id !== id);
  render();
}

function clearCompleted() {
  tasks = tasks.filter(t => !t.done);
  render();
}

function setFilter(f) {
  filter = f;
  filterBtns.forEach(b => {
    b.classList.toggle("active", b.dataset.filter === f);
    b.setAttribute("aria-selected", b.dataset.filter === f ? "true" : "false");
  });
  render();
}

// === Events ===
addBtn.addEventListener("click", addTask);
newTaskInput.addEventListener("keydown", e => {
  if (e.key === "Enter") addTask();
});
clearCompletedBtn.addEventListener("click", clearCompleted);
filterBtns.forEach(b => b.addEventListener("click", () => setFilter(b.dataset.filter)));

// === Init ===
render();
