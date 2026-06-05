document.addEventListener("DOMContentLoaded", function () {

  const taskForm = document.getElementById("taskForm");
  const taskNameInput = document.getElementById("taskName");
  const dueDateInput = document.getElementById("dueDate");
  const taskList = document.querySelector(".task-list");

  const STORAGE_KEY = "weeklyTasks";
  const ONE_WEEK = 7 * 24 * 60 * 60 * 1000;

  let tasks = [];
  let completedCount = 0;

  function hasActiveUser() {
    return window.PTM && PTM.getActiveUserName && PTM.getActiveUserName();
  }

  function scopedKey(key) {
    return hasActiveUser() && PTM.userKey ? PTM.userKey(key) : key;
  }

  function storageGet(key) {
    return localStorage.getItem(scopedKey(key));
  }

  function storageSet(key, value) {
    localStorage.setItem(scopedKey(key), value);
    window.dispatchEvent(new Event("ptm:dataChanged"));
  }

  loadTasks();

  // =========================
  // ADD TASK
  // =========================
  taskForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const taskName = taskNameInput.value.trim();
    const dueDate = dueDateInput.value;

    if (!taskName || !dueDate) return;

    const task = {
      id: Date.now(),
      name: taskName,
      date: dueDate,
      createdAt: Date.now(),
      completed: false
    };

    tasks.push(task);
    saveTasks();
    window.dispatchEvent(new Event("storage"));
    renderTask(task);

    taskForm.reset();
  });

  // =========================
  // RENDER TASK
  // =========================
  function renderTask(task) {

    const taskItem = document.createElement("div");
    taskItem.classList.add("task-item");
    if (task.completed) {
      taskItem.classList.add("completed");
      completedCount++;
    }

    taskItem.innerHTML = `
      <div class="task-text">
        <strong>${task.name}</strong><br>
        <small>Due: ${task.date}</small>
      </div>
      <div class="task-buttons">
        <button class="edit-btn">Edit</button>
        <button class="complete-btn">
          ${task.completed ? "Completed" : "Complete"}
        </button>
        <button class="delete-btn">Delete</button>
      </div>
    `;

    const completeBtn = taskItem.querySelector(".complete-btn");
    const deleteBtn = taskItem.querySelector(".delete-btn");
    const editBtn = taskItem.querySelector(".edit-btn");
    const taskText = taskItem.querySelector(".task-text");

    if (task.completed) completeBtn.disabled = true;

    // COMPLETE
    completeBtn.addEventListener("click", function () {
        if (!task.completed) {
          task.completed = true;
          taskItem.classList.add("completed");
        completeBtn.textContent = "Completed";
        completeBtn.disabled = true;
        completedCount++;
        saveTasks();
        window.dispatchEvent(new Event("storage"));
        checkReward();
      }
    });

    // DELETE
    deleteBtn.addEventListener("click", function () {
      tasks = tasks.filter(t => t.id !== task.id);
      if (task.completed) completedCount--;
      saveTasks();
      window.dispatchEvent(new Event("storage"));
      taskItem.remove();
    });

    // EDIT
    editBtn.addEventListener("click", function () {
      const newTask = prompt("Edit your task:", task.name);
      if (newTask && newTask.trim() !== "") {
        task.name = newTask.trim();
        taskText.querySelector("strong").textContent = task.name;
        saveTasks();
        window.dispatchEvent(new Event("storage"));
      }
    });

    taskList.appendChild(taskItem);
  }

  // =========================
  // LOAD TASKS
  // =========================
  function loadTasks() {

    const storedTasks = JSON.parse(storageGet(STORAGE_KEY)) || [];
    const now = Date.now();

    // Remove expired tasks
    tasks = storedTasks.filter(task => now - task.createdAt < ONE_WEEK);

    saveTasks();
    window.dispatchEvent(new Event("storage")); // Save filtered list

    completedCount = 0;
    taskList.innerHTML = "";

    tasks.forEach(task => renderTask(task));
  }

  // =========================
  // SAVE TASKS
  // =========================
  function saveTasks() {
    storageSet(STORAGE_KEY, JSON.stringify(tasks));
  }

  // =========================
  // REWARD SYSTEM
  // =========================
  function checkReward() {
    if (completedCount === 5) {
      alert("🎉 You completed 5 weekly tasks! Reward unlocked!");
    }
  }

});
document.addEventListener("DOMContentLoaded", function () {

    const name = localStorage.getItem("userName");

    document.getElementById("welcomeName").innerText =
        name ? "Welcome, " + name + " 👋" : "Welcome 👋";

});
function getWeeklyData(tasks){

let weekly = {};

tasks.forEach(task => {

if(task.completed){

let date = new Date(task.taskDate);

let week = Math.ceil(date.getDate()/7);

let key = date.getFullYear() + "-W" + week;

weekly[key] = (weekly[key] || 0) + 1;

}

});

return weekly;

}
