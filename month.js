document.addEventListener("DOMContentLoaded", function () {

const taskForm = document.getElementById("taskForm");
const taskNameInput = document.getElementById("taskName");
const dueDateInput = document.getElementById("dueDate");
const taskList = document.querySelector(".task-list");
const completedDisplay = document.getElementById("completedCount");

const STORAGE_KEY = "monthlyTasks";
const DATE_KEY = "monthly_start_date";
const ONE_MONTH = 30 * 24 * 60 * 60 * 1000;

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

function storageRemove(key) {
localStorage.removeItem(scopedKey(key));
window.dispatchEvent(new Event("ptm:dataChanged"));
}


// =================
// INITIAL LOAD
// =================

checkMonthlyReset();
loadTasks();


// =================
// ADD TASK
// =================

taskForm.addEventListener("submit", function(e){

e.preventDefault();

const taskName = taskNameInput.value.trim();
const dueDate = dueDateInput.value;

if(!taskName || !dueDate){
alert("Please fill all fields");
return;
}

const task = {
id: Date.now(),
name: taskName,
date: dueDate,
completed: false
};

tasks.push(task);

saveTasks();

renderTask(task);

taskForm.reset();

});


// =================
// RENDER TASK
// =================

function renderTask(task){

const taskItem = document.createElement("div");

taskItem.classList.add("task-item");

if(task.completed){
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


// COMPLETE

completeBtn.addEventListener("click", function(){

if(!task.completed){

task.completed = true;

taskItem.classList.add("completed");

completeBtn.textContent = "Completed";

completeBtn.disabled = true;

completedCount++;

updateCompletedDisplay();

saveTasks();

checkReward();

}

});


// DELETE

deleteBtn.addEventListener("click", function(){

tasks = tasks.filter(t => t.id !== task.id);

if(task.completed) completedCount--;

updateCompletedDisplay();

saveTasks();

taskItem.remove();

});


// EDIT

editBtn.addEventListener("click", function(){

const newTask = prompt("Edit your task:", task.name);

if(newTask && newTask.trim() !== ""){

task.name = newTask.trim();

taskText.querySelector("strong").textContent = task.name;

saveTasks();

}

});


taskList.appendChild(taskItem);

updateCompletedDisplay();

}


// =================
// LOAD TASKS
// =================

function loadTasks(){

tasks = JSON.parse(storageGet(STORAGE_KEY)) || [];

taskList.innerHTML = "";

completedCount = 0;

tasks.forEach(task => renderTask(task));

}


// =================
// SAVE TASKS
// =================

function saveTasks(){

storageSet(STORAGE_KEY, JSON.stringify(tasks));

}


// =================
// UPDATE COUNT
// =================

function updateCompletedDisplay(){

completedDisplay.textContent = completedCount;

}


// =================
// REWARD SYSTEM
// =================

function checkReward(){

if(completedCount === 5){

alert("🎉 You completed 5 monthly tasks! Reward unlocked!");

}

}


// =================
// MONTHLY RESET
// =================

function checkMonthlyReset(){

let startDate = storageGet(DATE_KEY);

const now = Date.now();

if(!startDate){

storageSet(DATE_KEY, now.toString());

return;

}

startDate = parseInt(startDate);

if(now - startDate >= ONE_MONTH){

storageRemove(STORAGE_KEY);

tasks = [];

taskList.innerHTML = "";

completedCount = 0;

updateCompletedDisplay();

storageSet(DATE_KEY, now.toString());

alert("🗓️ Monthly reset! Tasks cleared.");

}

}

});


// =================
// WELCOME USER
// =================

document.addEventListener("DOMContentLoaded", function(){

const name = localStorage.getItem("userName");

document.getElementById("welcomeName").innerText =
name ? "Welcome, " + name + " 👋" : "Welcome 👋";

});
