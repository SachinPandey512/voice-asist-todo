let taskList = JSON.parse(localStorage.getItem("taskList")) || [];
const listElement = document.getElementById("taskList");
const statusText = document.getElementById("statusText");
let selectedTaskIndex = null;

function addTask(text) {
  taskList.push({ text, done: false });
  saveTasks();
  renderTasks();
}

function deleteTask(index) {
  if (taskList[index]) {
    taskList.splice(index, 1);
    saveTasks();
    renderTasks();
  }
}

function markTaskDone(index) {
  if (taskList[index]) {
    taskList[index].done = true;
    saveTasks();
    renderTasks();
  }
}

function editTask(index, newText) {
  if (taskList[index]) {
    taskList[index].text = newText;
    saveTasks();
    renderTasks();
    statusText.innerText = `✏️ Task ${index + 1} updated to: "${newText}"`;
  }
}

function clearAllTasks() {
  taskList = [];
  saveTasks();
  renderTasks();
  statusText.innerText = "🧹 All tasks cleared.";
  speak("All tasks have been deleted.");
}

function speak(text) {
  const utterance = new SpeechSynthesisUtterance(text);
  speechSynthesis.speak(utterance);
}

function renderTasks() {
  listElement.innerHTML = "";
  taskList.forEach((task, idx) => {
    const li = document.createElement("li");
    li.innerText = `${idx + 1}. ${task.text} ${task.done ? "✅" : ""}`;
    listElement.appendChild(li);
  });
}

function saveTasks() {
  localStorage.setItem("taskList", JSON.stringify(taskList));
}

function askToOpenTask() {
  let text = `You have ${taskList.length} tasks. `;
  taskList.forEach((task, idx) => {
    text += `Task ${idx + 1}: ${task.text}. `;
  });
  text += "Which task do you want to open?";
  statusText.innerText = "📋 Reading tasks...";
  speak(text);
}

document.getElementById("startBtn").addEventListener("click", () => {
  if (typeof annyang !== "undefined" && annyang) {
    statusText.innerText = "🎤 Listening with annyang...";

    const commands = {
      "add task *task": function (task) {
        if (task) {
          addTask(task);
          statusText.innerText = `📝 Added task: "${task}"`;
        }
      },
      "add detailed task *details": function (details) {
        const [title, ...rest] = details.split(" - ");
        const fullText = rest.length ? `${title.trim()}: ${rest.join(" - ").trim()}` : title.trim();
        addTask(fullText);
        statusText.innerText = `📝 Added detailed task: "${fullText}"`;
      },

      "delete task :num": function (num) {
        const index = parseInt(num, 10) - 1;
        deleteTask(index);
        statusText.innerText = `🗑️ Deleted task ${num}`;
      },
      "mark task :num": function (num) {
        const index = parseInt(num, 10) - 1;
        markTaskDone(index);
        statusText.innerText = `✅ Marked task ${num} as done`;
      },
      "clear all task": function () {
        clearAllTasks();
      },
      "open task": function () {
        if (taskList.length === 0) {
          statusText.innerText = "📭 No tasks available.";
          speak("You have no tasks.");
        } else {
          askToOpenTask();
        }
      },
      "open task :num": function (num) {
        const index = parseInt(num, 10) - 1;
        if (taskList[index]) {
          selectedTaskIndex = index;
          const task = taskList[index].text;
          statusText.innerText = `✏️ Ready to edit task ${num}: "${task}" — say: edit task to <your new task>`;
          speak(`Task ${num} is: ${task}. Say: edit task to ... to update it.`);
        } else {
          statusText.innerText = ` Invalid task number: ${num}`;
        }
      },
      "edit task to *newText": function (newText) {
        if (selectedTaskIndex !== null && taskList[selectedTaskIndex]) {
          editTask(selectedTaskIndex, newText);
          selectedTaskIndex = null;
        } else {
          statusText.innerText = " No task selected to edit.";
        }
      },
      "*anything else": function (input) {
        statusText.innerText = `🤔 Sorry, I didn't understand: "${input}"`;
      }
    };

    annyang.removeCommands();
    annyang.addCommands(commands);
    annyang.start({ autoRestart: true, continuous: false });
  } else {
    statusText.innerText = " annyang is not supported in your browser.";
  }
});

renderTasks();
