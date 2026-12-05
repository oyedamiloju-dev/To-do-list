/* =========================================================
   FINAL APP.JS — NEO-MODERN DASHBOARD
   Includes:
   - Login / Register
   - Add tasks
   - Priority + Category
   - Search + Sorting + Filtering
   - Dark mode
   - Theme colors
   - Avatar upload
   - Progress bar
   - Toast notifications
   - Swipe gestures
   - Local notifications
   ========================================================= */

/* ------------------ Firebase Setup ------------------ */


console.log("APP JS LOADED");
console.log("Firebase Connected:", db);
console.log("Current Page:", window.location.pathname);

/* ------------------ Helpers ------------------ */
function toast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;

  t.innerText = msg;
  t.classList.add("show");

  setTimeout(() => t.classList.remove("show"), 2500);
}

function getUser() {
  return localStorage.getItem("user");
}

function requireLogin() {
  if (!getUser()) window.location = "login.html";
}

/* ------------------ Dark Mode ------------------ */
const themeToggle = document.getElementById("themeToggle");
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    themeToggle.innerText = document.body.classList.contains("dark") ? "☀️" : "🌙";
  });
}

/* ------------------ Logout ------------------ */
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("user");
    window.location = "login.html";
  });
}

/* =========================================================
   LOGIN PAGE
   ========================================================= */
const loginForm = document.getElementById("loginForm");

if (loginForm) {

  console.log("Login Form Found");

  loginForm.addEventListener("submit", (e) => {

    console.log("Login Clicked");

    e.preventDefault();

    const user = loginUser.value.trim();
    const pass = loginPass.value.trim();

    db.ref("users/" + user).once("value", snap => {

      console.log("Database returned:", snap.val());

      if (!snap.exists()) {
        console.log("User does not exist");
        return toast("User does not exist");
      }

      if (snap.val().password !== pass) {
        console.log("Wrong password");
        return toast("Incorrect password");
      }

      console.log("Login Success");

      localStorage.setItem("user", user);
      window.location = "index.html";
    });
  });
}

/* =========================================================
   REGISTER PAGE
   ========================================================= */
const registerForm = document.getElementById("registerForm");

if (registerForm) {

  console.log("Register Form Found");

  registerForm.addEventListener("submit", (e) => {

    console.log("Register Clicked");

    e.preventDefault();

    const user = regUser.value.trim();
    const pass = regPass.value.trim();

    db.ref("users/" + user).set({
      password: pass
    });

    console.log("User Saved");

    toast("Account created");

    setTimeout(() => {
      window.location = "login.html";
    }, 1500);

  });
}

/* =========================================================
   ADD TASK PAGE
   ========================================================= */
const addTaskForm = document.getElementById("addTaskForm");
if (addTaskForm) {
  requireLogin();

  addTaskForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const user = getUser();
    const id = Date.now();

    const task = {
      id,
      title: title.value,
      description: description.value,
      due: dueDate.value,
      priority: priority.value,
      category: category.value,
      created: new Date().toISOString(),
      completed: false
    };

    db.ref("tasks/" + user + "/" + id).set(task);

    toast("Task added successfully");
    addTaskForm.reset();
  });
}

/* =========================================================
   TASK LIST PAGE (index.html)
   ========================================================= */
const taskList = document.getElementById("taskList");
if (taskList) {
  requireLogin();
  const user = getUser();

  db.ref("tasks/" + user).on("value", snap => {
    const tasks = snap.val() || {};
    renderTasks(Object.values(tasks));
  });

  function renderTasks(tasks) {
    const search = searchInput.value.toLowerCase();
    const sort = sortSelect.value;
    const cat = filterCategory.value;
    const pri = filterPriority.value;

    let filtered = tasks.filter(t =>
      t.title.toLowerCase().includes(search) ||
      t.description.toLowerCase().includes(search)
    );

    if (cat !== "all") filtered = filtered.filter(t => t.category === cat);
    if (pri !== "all") filtered = filtered.filter(t => t.priority === pri);

    if (sort === "priority") {
      const order = { High: 1, Medium: 2, Low: 3 };
      filtered.sort((a, b) => order[a.priority] - order[b.priority]);
    } else if (sort === "date") {
      filtered.sort((a, b) => new Date(a.due) - new Date(b.due));
    } else if (sort === "category") {
      filtered.sort((a, b) => a.category.localeCompare(b.category));
    } else if (sort === "created") {
      filtered.sort((a, b) => new Date(a.created) - new Date(b.created));
    }

    taskList.innerHTML = "";

    filtered.forEach(t => {
      const div = document.createElement("div");
      div.className = `task priority-${t.priority.toLowerCase()}`;

      div.innerHTML = `
        <div class="tag">${t.category}</div>
        <strong>${t.title}</strong>
        <p>${t.description}</p>
        <p><b>Due:</b> ${t.due}</p>

        <button class="small" onclick="completeTask(${t.id})">Complete</button>
        <button class="small" onclick="deleteTask(${t.id})">Delete</button>
      `;

      /* Swipe gestures */
      let startX = 0;
      div.addEventListener("touchstart", e => startX = e.touches[0].clientX);
      div.addEventListener("touchend", e => {
        const endX = e.changedTouches[0].clientX;
        if (startX - endX > 80) deleteTask(t.id);
        if (endX - startX > 80) completeTask(t.id);
      });

      taskList.appendChild(div);
    });
  }

  window.completeTask = function(id) {
    db.ref("tasks/" + user + "/" + id).update({ completed: true });
    toast("Task completed");
  };

  window.deleteTask = function(id) {
    db.ref("tasks/" + user + "/" + id).remove();
    toast("Task deleted");
  };
}

/* =========================================================
   COMPLETED TASKS PAGE
   ========================================================= */
const archiveList = document.getElementById("archiveList");
if (archiveList) {
  requireLogin();
  const user = getUser();

  db.ref("tasks/" + user).on("value", snap => {
    const tasks = Object.values(snap.val() || {}).filter(t => t.completed);
    archiveList.innerHTML = "";

    tasks.forEach(t => {
      const div = document.createElement("div");
      div.className = "task priority-" + t.priority.toLowerCase();

      div.innerHTML = `
        <div class="tag">${t.category}</div>
        <strong>${t.title}</strong>
        <p>${t.description}</p>
        <p><b>Completed</b></p>
        <button class="small" onclick="deleteTask(${t.id})">Delete</button>
      `;

      archiveList.appendChild(div);
    });
  });
}

/* =========================================================
   PROFILE PAGE
   ========================================================= */
const avatarUpload = document.getElementById("avatarUpload");
const avatar = document.getElementById("avatar");
const usernameDisplay = document.getElementById("usernameDisplay");
const progressFill = document.getElementById("progressFill");
const themeColor = document.getElementById("themeColor");

if (avatarUpload) {
  requireLogin();
  const user = getUser();

  usernameDisplay.innerText = "Username: " + user;

  avatarUpload.addEventListener("change", () => {
    const file = avatarUpload.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      avatar.src = reader.result;
      localStorage.setItem("avatar", reader.result);
    };
    reader.readAsDataURL(file);
  });

  if (localStorage.getItem("avatar")) {
    avatar.src = localStorage.getItem("avatar");
  }

  db.ref("tasks/" + user).on("value", snap => {
    const tasks = Object.values(snap.val() || {});
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;

    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    progressFill.style.width = percent + "%";
  });

  themeColor.addEventListener("change", () => {
    const val = themeColor.value;
    const colors = {
      green: "#10b981",
      blue: "#3b82f6",
      purple: "#8b5cf6",
      orange: "#f97316",
      pink: "#ec4899"
    };
    document.documentElement.style.setProperty("--accent", colors[val]);
    document.documentElement.style.setProperty("--accent-hover", colors[val]);
  });
}

/* =========================================================
   LOCAL NOTIFICATIONS
   ========================================================= */
if ("Notification" in window) {
  Notification.requestPermission();
}

function checkDueTasks() {
  const user = getUser();
  if (!user) return;

  db.ref("tasks/" + user).once("value", snap => {
    const tasks = Object.values(snap.val() || {});
    const today = new Date().toISOString().split("T")[0];

    tasks.forEach(t => {
      if (!t.completed && t.due === today) {
        new Notification("Task Due Today", {
          body: t.title
        });
      }
    });
  });
}

setInterval(checkDueTasks, 60000);
