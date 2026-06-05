document.addEventListener("DOMContentLoaded", function () {

    const ctx = document.getElementById("taskChart");

   let tasks = [];

   if (window.PTM && PTM.getJSON) {
       tasks = PTM.getJSON("taskHistory", []) || [];
   } else {
       tasks = JSON.parse(localStorage.getItem("taskHistory")) || [];
   }

    let completedPerDay = {};

    tasks.forEach(task => {

        if (task.completed) {

            let date = task.taskDate || "Unknown";

            completedPerDay[date] = (completedPerDay[date] || 0) + 1;

        }

    });

    let labels = Object.keys(completedPerDay).sort(); // sort dates
    let values = labels.map(date => completedPerDay[date]);

    if (labels.length === 0) {
        labels = ["No Data"];
        values = [0];
    }

    new Chart(ctx, {
        type: "bar",
        data: {
    labels: labels,
    datasets: [{
        label: "Tasks Completed",
        data: values,
        backgroundColor: "#22c55e",
        borderRadius: 8,
        barThickness: 45,
        categoryPercentage: 0.95,
        barPercentage: 0.9
    }]
},

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {
                x: {
                    grid: {
                        display: false
                    }
                },

                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });

});

document.addEventListener("DOMContentLoaded", function () {

    const name = localStorage.getItem("userName");

    document.getElementById("welcomeName").innerText =
        name ? "Welcome, " + name + " 👋" : "Welcome 👋";

});
