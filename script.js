document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    if (window.location.pathname.includes("dashboard")) {
        checkAuth();
        initDashboard();
    }
});

// ========================
// UI Utilities
// ========================

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toastId = `toast-${Date.now()}`;
    const icon = type === 'success' ? 'fa-check-circle text-success' : (type === 'danger' ? 'fa-exclamation-circle text-danger' : 'fa-info-circle text-primary');
    
    const toastHTML = `
        <div id="${toastId}" class="toast align-items-center border-0 shadow-lg sleek-card mb-2" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body d-flex align-items-center gap-2 fw-medium">
                    <i class="fa-solid ${icon} fs-5"></i>
                    ${message}
                </div>
                <button type="button" class="btn-close me-2 m-auto theme-btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        </div>
    `;
    
    container.insertAdjacentHTML('beforeend', toastHTML);
    const toastEl = document.getElementById(toastId);
    const bsToast = new bootstrap.Toast(toastEl, { delay: 3000 });
    bsToast.show();

    toastEl.addEventListener('hidden.bs.toast', () => {
        toastEl.remove();
    });
}

function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
    const btns = document.querySelectorAll('#themeBtn i');
    btns.forEach(btn => {
        if (theme === 'dark') {
            btn.classList.replace('fa-moon', 'fa-sun');
        } else {
            btn.classList.replace('fa-sun', 'fa-moon');
        }
    });
}

// ========================
// Auth Logic
// ========================

// Signup
document.getElementById("signupForm")?.addEventListener("submit", function(e) {
    e.preventDefault();
    if (!this.checkValidity()) {
        e.stopPropagation();
        this.classList.add('was-validated');
        return;
    }

    let name = document.getElementById("name").value.trim();
    let email = document.getElementById("email").value.trim();
    let password = document.getElementById("password").value;
    let confirmPassword = document.getElementById("confirmPassword").value;

    if (password !== confirmPassword) {
        document.getElementById("confirmPassword").setCustomValidity("Passwords do not match");
        document.getElementById("confirmPasswordFeedback").innerText = "Passwords do not match.";
        this.classList.add('was-validated');
        return;
    } else {
        document.getElementById("confirmPassword").setCustomValidity("");
    }

    let user = { name, email, password };
    localStorage.setItem("user", JSON.stringify(user));

    showToast("Account created successfully!", "success");
    setTimeout(() => {
        window.location.href = "index.html";
    }, 1000);
});

// Login
document.getElementById("loginForm")?.addEventListener("submit", function(e) {
    e.preventDefault();
    if (!this.checkValidity()) {
        e.stopPropagation();
        this.classList.add('was-validated');
        return;
    }

    let email = document.getElementById("loginEmail").value.trim();
    let password = document.getElementById("loginPassword").value;

    let user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
        showToast("No account found. Please sign up.", "danger");
        return;
    }

    if (email === user.email && password === user.password) {
        localStorage.setItem("currentUser", JSON.stringify(user));
        showToast("Login successful!", "success");
        setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 800);
    } else {
        showToast("Invalid credentials.", "danger");
    }
});

function checkAuth() {
    let currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) {
        window.location.href = "index.html";
    } else {
        const welcomeEl = document.getElementById("welcome");
        if(welcomeEl) {
            welcomeEl.innerText = "Welcome, " + currentUser.name.split(' ')[0];
        }
    }
}

function logout() {
    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
}


// ========================
// Task Logic
// ========================

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Data Migration for old array structure
if (tasks.length > 0 && typeof tasks[0] === 'object' && !tasks[0].id) {
    tasks = tasks.map((t, index) => ({
        id: Date.now().toString() + index,
        text: t.text,
        completed: t.completed || false,
        priority: 'medium',
        timestamp: new Date().toISOString()
    }));
    saveTasks();
}

function initDashboard() {
    displayTasks();
    
    document.getElementById("taskInput")?.addEventListener("keypress", function(e) {
        if (e.key === "Enter") addTask();
    });
}

function addTask() {
    const input = document.getElementById("taskInput");
    const prioritySelect = document.getElementById("taskPriority");
    const text = input.value.trim();
    
    if (!text) {
        input.classList.add("is-invalid");
        return;
    }
    input.classList.remove("is-invalid");

    const newTask = {
        id: Date.now().toString(),
        text: text,
        priority: prioritySelect.value,
        completed: false,
        timestamp: new Date().toISOString()
    };

    tasks.push(newTask);
    saveTasks();
    
    input.value = "";
    prioritySelect.value = "medium";
    
    showToast("Task added successfully", "success");
    displayTasks();
}

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function formatTime(isoString) {
    const date = new Date(isoString);
    const today = new Date();
    
    if (date.setHours(0,0,0,0) === today.setHours(0,0,0,0)) {
        return "Today, " + new Date(isoString).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    }
    return new Date(isoString).toLocaleDateString([], {month: 'short', day: 'numeric'});
}

function getPriorityIcon(priority) {
    if (priority === 'high') return '<i class="fa-solid fa-circle text-danger ms-2" style="font-size: 8px;"></i>';
    if (priority === 'medium') return '<i class="fa-solid fa-circle text-warning ms-2" style="font-size: 8px;"></i>';
    return '<i class="fa-solid fa-circle text-info ms-2" style="font-size: 8px;"></i>';
}

function displayTasks() {
    const list = document.getElementById("taskList");
    const emptyState = document.getElementById("emptyState");
    const searchInput = document.getElementById("searchInput")?.value.toLowerCase() || "";
    const filterValue = document.querySelector('input[name="statusFilter"]:checked')?.value || "all";
    
    if (!list) return;

    list.innerHTML = "";
    
    // Filter
    let filteredTasks = tasks.filter(t => {
        const matchesSearch = t.text.toLowerCase().includes(searchInput);
        const matchesStatus = filterValue === 'all' 
                            || (filterValue === 'active' && !t.completed) 
                            || (filterValue === 'completed' && t.completed);
        return matchesSearch && matchesStatus;
    });

    // Sort by timestamp desc
    filteredTasks.sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));

    if (filteredTasks.length === 0) {
        emptyState?.classList.remove("d-none");
    } else {
        emptyState?.classList.add("d-none");
    }

    filteredTasks.forEach((t) => {
        const timeStr = formatTime(t.timestamp);
        
        list.innerHTML += `
        <div class="task-item p-3 d-flex justify-content-between align-items-sm-center flex-column flex-sm-row gap-3 ${t.completed ? 'completed' : ''} priority-${t.priority}">
            <div class="d-flex align-items-start gap-3 flex-grow-1">
                <div class="pt-1">
                    <input type="checkbox" class="custom-checkbox" ${t.completed ? 'checked' : ''} onchange="toggleTask('${t.id}')">
                </div>
                <div>
                    <div class="task-text fw-medium text-dark-emphasis mb-1" style="word-break: break-word;">
                        ${t.text} ${getPriorityIcon(t.priority)}
                    </div>
                    <div class="small text-muted d-flex align-items-center gap-2">
                        <span><i class="fa-regular fa-clock me-1"></i>${timeStr}</span>
                        <span class="badge ${t.priority==='high'?'bg-danger-subtle text-danger':(t.priority==='medium'?'bg-warning-subtle text-warning':'bg-info-subtle text-info')} fw-normal rounded-pill px-2 py-0 border-0 text-capitalize">${t.priority}</span>
                    </div>
                </div>
            </div>
            
            <div class="d-flex gap-2 ms-sm-auto align-items-center">
                <button class="btn btn-outline-secondary action-btn border-secondary-subtle" onclick="openEditModal('${t.id}')" title="Edit">
                    <i class="fa-solid fa-pen fa-sm"></i>
                </button>
                <button class="btn btn-outline-danger action-btn border-danger-subtle hover-bg-danger-subtle" onclick="deleteTask('${t.id}')" title="Delete">
                    <i class="fa-solid fa-trash fa-sm"></i>
                </button>
            </div>
        </div>`;
    });

    const countEl = document.getElementById("taskCount");
    if(countEl) countEl.innerText = "Total: " + tasks.length;
}

function filterTasks() {
    displayTasks();
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if(task) {
        task.completed = !task.completed;
        saveTasks();
        displayTasks();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    displayTasks();
    showToast("Task deleted", "danger");
}

function clearAllTasks() {
    if(tasks.length === 0) {
        showToast("No tasks to clear.", "info");
        return;
    }
    if(confirm("Are you sure you want to clear all tasks?")) {
        tasks = [];
        saveTasks();
        displayTasks();
        showToast("All tasks cleared", "danger");
    }
}

let editModal;
function openEditModal(id) {
    const task = tasks.find(t => t.id === id);
    if(!task) return;
    
    document.getElementById("editTaskId").value = task.id;
    document.getElementById("editTaskInput").value = task.text;
    document.getElementById("editTaskPriority").value = task.priority;
    document.getElementById("editTaskInput").classList.remove("is-invalid");
    
    if(!editModal) {
        editModal = new bootstrap.Modal(document.getElementById('editTaskModal'));
    }
    editModal.show();
}

function saveTaskEdit() {
    const id = document.getElementById("editTaskId").value;
    const newText = document.getElementById("editTaskInput").value.trim();
    const newPriority = document.getElementById("editTaskPriority").value;
    const input = document.getElementById("editTaskInput");
    
    if(!newText) {
        input.classList.add("is-invalid");
        return;
    }
    
    const taskIndex = tasks.findIndex(t => t.id === id);
    if(taskIndex !== -1) {
        tasks[taskIndex].text = newText;
        tasks[taskIndex].priority = newPriority;
        saveTasks();
        
        editModal.hide();
        displayTasks();
        showToast("Task updated successfully", "success");
    }
}