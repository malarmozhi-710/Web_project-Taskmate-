// ===============================
// HOME PAGE JAVASCRIPT
// ===============================

// Run when page loads
document.addEventListener("DOMContentLoaded", function () {
    loadDashboard();
});

// Refresh when returning to page
window.addEventListener("focus", function () {
    loadDashboard();
});

function getTasks(key) {
    if (window.PTM && PTM.getJSON) {
        return PTM.getJSON(key, []) || [];
    }
    return JSON.parse(localStorage.getItem(key)) || [];
}

function setTasks(key, value) {
    if (window.PTM && PTM.setJSON) {
        PTM.setJSON(key, value);
        return;
    }
    localStorage.setItem(key, JSON.stringify(value));
}

// ===============================
// LOAD DASHBOARD
// ===============================
function loadDashboard() {

    const dailyTasks = getTasks("dailyTasks");
    const weeklyTasks = getTasks("weeklyTasks");
    const monthlyTasks = getTasks("monthlyTasks");

    updateCounts(dailyTasks, weeklyTasks, monthlyTasks);

    displayTasks("daily", dailyTasks);
    displayTasks("weekly", weeklyTasks);
    displayTasks("monthly", monthlyTasks);
}

// ===============================
// UPDATE COUNTS
// ===============================
function updateCounts(daily, weekly, monthly) {

    let completedCount = 0;

    const allTasks = [...daily, ...weekly, ...monthly];

    allTasks.forEach(task => {
        if (task.completed) {
            completedCount++;
        }
    });

    document.getElementById("dailyCount").innerText =
        daily.length + " Tasks";

    document.getElementById("weeklyCount").innerText =
        weekly.length + " Tasks";

    document.getElementById("monthlyCount").innerText =
        monthly.length + " Tasks";

    document.getElementById("completedCount").innerText =
        completedCount + " Tasks";
}

// ===============================
// DISPLAY TASKS
// ===============================
function displayTasks(type, tasks) {

    let ul;

    if (type === "daily") {
        ul = document.getElementById("dailyList");
    } 
    else if (type === "weekly") {
        ul = document.getElementById("weeklyList");
    } 
    else {
        ul = document.getElementById("monthlyList");
    }

    if (!ul) return;

    ul.innerHTML = "";

    tasks.forEach(task => {

        const li = document.createElement("li");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        // Optional: update completed status when clicked
        checkbox.addEventListener("change", function () {
            task.completed = checkbox.checked;
            saveTasks(type, tasks);
            window.dispatchEvent(new Event("ptm:dataChanged"));
            loadDashboard();
        });

        li.appendChild(checkbox);
        li.appendChild(
            document.createTextNode(" " + task.name)
        );

        ul.appendChild(li);
    });
}

// ===============================
// SAVE TASKS
// ===============================
function saveTasks(type, tasks) {

    if (type === "daily") {
        setTasks("dailyTasks", tasks);
    } 
    else if (type === "weekly") {
        setTasks("weeklyTasks", tasks);
    } 
    else {
        setTasks("monthlyTasks", tasks);
    }
}
document.addEventListener("DOMContentLoaded", function() {
    const name = localStorage.getItem("userName");

    if(name) {
        document.getElementById("welcomeMessage").innerText = 
            "Welcome, " + name + " 👋";
    }
});
// ===============================
// MOTIVATION TYPE ANIMATION
// ===============================

const words = [
  "Start your day with focus and finish every task with confidence 🚀",
  "Small progress every day leads to big success over time 🌟",
  "Stay organized, stay focused, and achieve your goals today 🎯",
  "Every completed task brings you closer to your dreams ✔",
  "Consistency and effort will always lead to success 🔥",
  "Take one step at a time and keep moving forward 💡",
  "Your future is built by the tasks you complete today 🏆"
];

let wordIndex = 0;
let charIndex = 0;
let deleting = false;

const textElement = document.getElementById("typeText");

function typeEffect(){

  const currentWord = words[wordIndex];

  if(deleting){
    textElement.textContent = currentWord.substring(0,charIndex--);
  }
  else{
    textElement.textContent = currentWord.substring(0,charIndex++);
  }

  let speed = deleting ? 20 : 50;

  if(!deleting && charIndex === currentWord.length){
      deleting = true;
      speed = 1500;
  }

  else if(deleting && charIndex === 0){
      deleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      speed = 400;
  }

  setTimeout(typeEffect,speed);
}

document.addEventListener("DOMContentLoaded",function(){
  typeEffect();
});
