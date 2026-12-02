
"use strict";

/* =========================================
   NEXORA - UTILITY FUNCTIONS
========================================= */

const $ = (selector) => document.querySelector(selector);

const $$ = (selector) =>
    document.querySelectorAll(selector);

const page = document.body.dataset.page;

const STATUS_NAMES = {
    todo: "To Do",
    progress: "In Progress",
    done: "Completed"
};

const STORAGE_KEY = "nexora-workspace-v1";


/* =========================================
   SAFE BROWSER STORAGE
========================================= */

const storage = {

    get(key, fallback = null) {

        try {

            const value = localStorage.getItem(key);

            return value === null
                ? fallback
                : JSON.parse(value);

        } catch {

            return fallback;

        }

    },

    set(key, value) {

        try {

            localStorage.setItem(
                key,
                JSON.stringify(value)
            );

            return true;

        } catch {

            return false;

        }

    }

};


/* =========================================
   HELPER FUNCTIONS
========================================= */

function createId() {

    if (
        window.crypto &&
        typeof window.crypto.randomUUID === "function"
    ) {
        return window.crypto.randomUUID();
    }

    return Date.now().toString(36) +
        Math.random().toString(36).slice(2);

}

function escapeHTML(value) {

    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");

}

function dateAfter(days = 0) {

    const date = new Date();

    date.setDate(date.getDate() + days);

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;

}

function formatDate(value) {

    if (!value) {
        return "No deadline";
    }

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
        return "Invalid date";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

}

function isOverdue(task) {

    return task.status !== "done" &&
        Boolean(task.deadline) &&
        task.deadline < dateAfter();

}


/* =========================================
   SHARED HEADER
========================================= */

function renderHeader() {

    const pages = [

        ["home", "Home", "index.html"],

        ["dashboard", "Dashboard", "dashboard.html"],

        ["projects", "Projects", "projects.html"],

        ["tasks", "Tasks", "tasks.html"],

        ["about", "About", "about.html"],

        ["contact", "Contact", "contact.html"]

    ];

    const links = pages.map(([id, name, href]) => {

        const active = page === id;

        return `
            <li>
                <a href="${href}"
                    class="${active ? "active" : ""}"
                    ${active ? 'aria-current="page"' : ""}>
                    ${name}
                </a>
            </li>
        `;

    }).join("");

    $("#site-header").innerHTML = `

        <div id="scroll-progress"></div>

        <nav class="navbar container"
            aria-label="Main navigation">

            <a href="index.html" class="brand">

                <img src="assets/images/logo.svg"
                    alt="" width="38" height="38">

                nexora<span>.</span>

            </a>

            <ul class="nav-links" id="nav-links">
                ${links}
            </ul>

            <div class="nav-actions">

                <button id="theme-toggle"
                    class="icon-btn"
                    aria-label="Switch colour theme">
                    ☾
                </button>

                <a href="dashboard.html"
                    class="btn primary small nav-workspace">
                    Workspace →
                </a>

                <button id="menu-toggle"
                    class="icon-btn"
                    aria-label="Open navigation"
                    aria-expanded="false"
                    aria-controls="nav-links">
                    ☰
                </button>

            </div>

        </nav>

    `;

}


/* =========================================
   SHARED FOOTER
========================================= */

function renderFooter() {

    $("#site-footer").innerHTML = `

        <div class="container footer-grid">

            <div class="footer-brand">

                <a href="index.html" class="brand">

                    <img src="assets/images/logo.svg"
                        alt="" width="38" height="38">

                    nexora<span>.</span>

                </a>

                <p>
                    A smarter workspace for planning projects,
                    organising tasks and achieving meaningful progress.
                </p>

            </div>

            <div class="footer-links">

                <h4>Workspace</h4>

                <a href="dashboard.html">Dashboard</a>
                <a href="projects.html">Projects</a>
                <a href="tasks.html">Task Board</a>

            </div>

            <div class="footer-links">

                <h4>Company</h4>

                <a href="about.html">About Nexora</a>
                <a href="contact.html">Contact</a>

                <a href="https://developer.mozilla.org/"
                    target="_blank"
                    rel="noopener noreferrer">
                    Web Resources ↗
                </a>

            </div>

        </div>

        <div class="container footer-bottom">

            <p>
                &copy; ${new Date().getFullYear()} Nexora.
                All rights reserved.
            </p>

            <p>Built with HTML, CSS and JavaScript.</p>

        </div>

    `;

}

renderHeader();

renderFooter();


/* =========================================
   TOAST NOTIFICATION SYSTEM
========================================= */

const toast = document.createElement("div");

toast.className = "toast";

toast.setAttribute("role", "status");

toast.setAttribute("aria-live", "polite");

toast.innerHTML = `
    <span class="toast-icon">✓</span>
    <span class="toast-message"></span>
`;

document.body.appendChild(toast);

let toastTimer;

function showToast(message, type = "success") {

    toast.querySelector(".toast-message")
        .textContent = message;

    toast.querySelector(".toast-icon")
        .textContent = type === "error" ? "!" : "✓";

    toast.classList.toggle(
        "error",
        type === "error"
    );

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 3500);

}


/* =========================================
   DARK AND LIGHT THEMES
========================================= */

const themeToggle = $("#theme-toggle");

function applyTheme(theme) {

    document.documentElement.dataset.theme = theme;

    themeToggle.textContent =
        theme === "dark" ? "☀" : "☾";

    themeToggle.setAttribute(
        "aria-label",
        theme === "dark"
            ? "Switch to light mode"
            : "Switch to dark mode"
    );

}

const savedTheme = storage.get("nexora-theme");

const initialTheme = ["light", "dark"].includes(savedTheme)

    ? savedTheme

    : window.matchMedia(
        "(prefers-color-scheme: dark)"
    ).matches

        ? "dark"

        : "light";

applyTheme(initialTheme);

themeToggle.addEventListener("click", () => {

    const currentTheme =
        document.documentElement.dataset.theme;

    const nextTheme =
        currentTheme === "dark"
            ? "light"
            : "dark";

    applyTheme(nextTheme);

    const saved = storage.set(
        "nexora-theme",
        nextTheme
    );

    showToast(
        saved
            ? `${nextTheme === "dark" ? "Dark" : "Light"} mode enabled.`
            : "Theme changed for this session only.",
        saved ? "success" : "error"
    );

});


/* =========================================
   RESPONSIVE MOBILE NAVIGATION
========================================= */

const menuToggle = $("#menu-toggle");

const navLinks = $("#nav-links");

function closeMenu() {

    navLinks.classList.remove("open");

    menuToggle.textContent = "☰";

    menuToggle.setAttribute(
        "aria-expanded",
        "false"
    );

    menuToggle.setAttribute(
        "aria-label",
        "Open navigation"
    );

}

menuToggle.addEventListener("click", () => {

    const open = navLinks.classList.toggle("open");

    menuToggle.textContent = open ? "×" : "☰";

    menuToggle.setAttribute(
        "aria-expanded",
        String(open)
    );

    menuToggle.setAttribute(
        "aria-label",
        open
            ? "Close navigation"
            : "Open navigation"
    );

});

navLinks.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", closeMenu);

});

document.addEventListener("click", event => {

    if (!event.target.closest(".navbar")) {

        closeMenu();

    }

});

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        closeMenu();

    }

});

window.addEventListener("resize", () => {

    if (window.innerWidth > 800) {

        closeMenu();

    }

});


/* =========================================
   SCROLL PROGRESS AND BACK TO TOP
========================================= */

const backTop = document.createElement("button");

backTop.id = "back-top";

backTop.type = "button";

backTop.textContent = "↑";

backTop.setAttribute(
    "aria-label",
    "Back to top"
);

document.body.appendChild(backTop);

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

function handleScroll() {

    const availableHeight =
        document.documentElement.scrollHeight -
        window.innerHeight;

    const percentage = availableHeight > 0

        ? (window.scrollY / availableHeight) * 100

        : 0;

    $("#scroll-progress").style.width =
        `${Math.max(0, Math.min(100, percentage))}%`;

    backTop.classList.toggle(
        "visible",
        window.scrollY > 400
    );

}

window.addEventListener(
    "scroll",
    handleScroll,
    { passive: true }
);

backTop.addEventListener("click", () => {

    window.scrollTo({

        top: 0,

        behavior: reducedMotion
            ? "auto"
            : "smooth"

    });

});

handleScroll();


/* =========================================
   SCROLL REVEAL ANIMATIONS
========================================= */

if (
    "IntersectionObserver" in window &&
    !reducedMotion
) {

    document.body.classList.add("reveal-enabled");

    const observer = new IntersectionObserver(

        entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);

                }

            });

        },

        { threshold: 0.05 }

    );

    $$(".reveal").forEach(element => {

        observer.observe(element);

    });

}


/* =========================================
   SAMPLE WORKSPACE DATA
========================================= */

function getSampleData() {

    return {

        projects: [

            {
                id: "project-1",

                name: "Website Redesign",

                description:
                    "Create a refined, responsive corporate website with a modern user experience.",

                category: "Development",

                deadline: dateAfter(15)

            },

            {
                id: "project-2",

                name: "Brand Identity",

                description:
                    "Develop a consistent visual identity including typography, colours and brand assets.",

                category: "Design",

                deadline: dateAfter(20)

            },

            {
                id: "project-3",

                name: "Market Research",

                description:
                    "Analyse industry trends and prepare a structured research report.",

                category: "Research",

                deadline: dateAfter(10)

            }

        ],

        tasks: [

            {
                id: "task-1",

                title: "Create homepage wireframe",

                description:
                    "Prepare the initial layout and information hierarchy.",

                projectId: "project-1",

                priority: "High",

                deadline: dateAfter(2),

                status: "done"

            },

            {
                id: "task-2",

                title: "Develop navigation system",

                description:
                    "Implement responsive navigation and theme switching.",

                projectId: "project-1",

                priority: "High",

                deadline: dateAfter(5),

                status: "progress"

            },

            {
                id: "task-3",

                title: "Test responsive layouts",

                description:
                    "Verify the website on desktop, tablet and mobile.",

                projectId: "project-1",

                priority: "Medium",

                deadline: dateAfter(8),

                status: "todo"

            },

            {
                id: "task-4",

                title: "Design brand logo",

                description:
                    "Prepare a professional and versatile logo concept.",

                projectId: "project-2",

                priority: "Medium",

                deadline: dateAfter(3),

                status: "done"

            },

            {
                id: "task-5",

                title: "Define colour palette",

                description:
                    "Select corporate colours and typography.",

                projectId: "project-2",

                priority: "Low",

                deadline: dateAfter(6),

                status: "progress"

            },

            {
                id: "task-6",

                title: "Collect competitor insights",

                description:
                    "Research relevant competitors and document findings.",

                projectId: "project-3",

                priority: "High",

                deadline: dateAfter(4),

                status: "todo"

            }

        ]

    };

}


/* =========================================
   WORKSPACE STATE
========================================= */

const savedData = storage.get(STORAGE_KEY);

let state;

if (
    savedData &&
    Array.isArray(savedData.projects) &&
    Array.isArray(savedData.tasks)
) {

    state = savedData;

} else {

    state = getSampleData();

    storage.set(STORAGE_KEY, state);

}

function persist(message) {

    const saved = storage.set(
        STORAGE_KEY,
        state
    );

    if (saved) {

        showToast(message);

    } else {

        showToast(
            "Changes applied for this session only. Browser storage is unavailable.",
            "error"
        );

    }

}

function findProject(id) {

    return state.projects.find(
        project => project.id === id
    );

}

function projectName(id) {

    return findProject(id)?.name || "Unassigned";

}

function getProjectStats(projectId) {

    const tasks = state.tasks.filter(
        task => task.projectId === projectId
    );

    const completed = tasks.filter(
        task => task.status === "done"
    ).length;

    const percentage = tasks.length

        ? Math.round(
            completed / tasks.length * 100
        )

        : 0;

    let status = "pending";

    if (
        tasks.length > 0 &&
        completed === tasks.length
    ) {

        status = "completed";

    } else if (

        tasks.some(task =>
            task.status === "progress" ||
            task.status === "done"
        )

    ) {

        status = "active";

    }

    return {

        total: tasks.length,

        completed,

        percentage,

        status

    };

}

function priorityBadge(priority) {

    const validPriority =
        ["High", "Medium", "Low"].includes(priority)
            ? priority
            : "Medium";

    return `
        <span class="priority-badge priority-${validPriority.toLowerCase()}">
            ${validPriority}
        </span>
    `;

}

function statusBadge(status) {

    const validStatus =
        Object.hasOwn(STATUS_NAMES, status)
            ? status
            : "todo";

    return `
        <span class="status-badge status-${validStatus}">
            ${STATUS_NAMES[validStatus]}
        </span>
    `;

}


/* =========================================
   HOME PAGE ALERT
   Required by the internship assignment
========================================= */

$("#welcome-btn")?.addEventListener("click", () => {

    alert(

        "Welcome to Nexora!\n\n" +

        "Your smarter project management workspace.\n\n" +

        "Plan projects, organise tasks and track your progress."

    );

    showToast("Welcome to the Nexora experience!");

});


/* =========================================
   DASHBOARD PAGE
========================================= */

function renderDashboard() {

    const tasks = state.tasks;

    const completed = tasks.filter(
        task => task.status === "done"
    ).length;

    const todo = tasks.filter(
        task => task.status === "todo"
    ).length;

    const progress = tasks.filter(
        task => task.status === "progress"
    ).length;

    const overdue = tasks.filter(
        isOverdue
    ).length;

    const total = tasks.length;

    const percentage = total

        ? Math.round(completed / total * 100)

        : 0;

    $("#total-projects").textContent =
        state.projects.length;

    $("#active-tasks").textContent =
        total - completed;

    $("#completed-tasks").textContent =
        completed;

    $("#overdue-tasks").textContent =
        overdue;

    $("#todo-count").textContent = todo;

    $("#progress-count").textContent = progress;

    $("#done-count").textContent = completed;

    $("#completion-rate").textContent =
        `${percentage}%`;

    const hour = new Date().getHours();

    $("#greeting").textContent =

        hour < 12

            ? "Good morning."

            : hour < 17

                ? "Good afternoon."

                : "Good evening.";

    $("#current-date").textContent =

        new Date().toLocaleDateString("en-IN", {

            weekday: "long",

            day: "numeric",

            month: "long",

            year: "numeric"

        });

    // Donut chart using CSS conic-gradient

    const todoPercent = total

        ? todo / total * 100

        : 0;

    const progressPercent = total

        ? (todo + progress) / total * 100

        : 0;

    $("#task-chart").style.background = total

        ? `conic-gradient(
            #94a3b8 0% ${todoPercent}%,
            #3b82f6 ${todoPercent}% ${progressPercent}%,
            #10b981 ${progressPercent}% 100%
        )`

        : "var(--border)";

    // Project progress list

    $("#project-progress-list").innerHTML =

        state.projects.length

            ? state.projects.map(project => {

                const stats =
                    getProjectStats(project.id);

                return `

                    <div class="progress-block">

                        <div class="progress-info">

                            <span>
                                ${escapeHTML(project.name)}
                            </span>

                            <strong>
                                ${stats.percentage}%
                            </strong>

                        </div>

                        <div class="progress-track"
                            role="progressbar"
                            aria-label="${escapeHTML(project.name)} progress"
                            aria-valuemin="0"
                            aria-valuemax="100"
                            aria-valuenow="${stats.percentage}">

                            <div class="progress-fill"
                                style="width: ${stats.percentage}%">
                            </div>

                        </div>

                    </div>

                `;

            }).join("")

            : `<div class="empty-state">No projects yet.</div>`;

    // Recent tasks table

    const recentTasks = [...tasks]
        .reverse()
        .slice(0, 6);

    $("#recent-tasks").innerHTML =

        recentTasks.length

            ? recentTasks.map(task => `

                <tr>

                    <td>
                        <strong>
                            ${escapeHTML(task.title)}
                        </strong>
                    </td>

                    <td>
                        ${escapeHTML(projectName(task.projectId))}
                    </td>

                    <td>
                        ${priorityBadge(task.priority)}
                    </td>

                    <td>
                        ${escapeHTML(formatDate(task.deadline))}
                    </td>

                    <td>
                        ${statusBadge(task.status)}
                    </td>

                </tr>

            `).join("")

            : `
                <tr>
                    <td colspan="5">
                        No tasks available.
                    </td>
                </tr>
            `;

}


/* =========================================
   MODAL HANDLING
========================================= */

$$("[data-close-dialog]").forEach(button => {

    button.addEventListener("click", () => {

        const dialog = document.getElementById(
            button.dataset.closeDialog
        );

        dialog?.close();

    });

});

$$("dialog").forEach(dialog => {

    dialog.addEventListener("click", event => {

        if (event.target !== dialog) {
            return;
        }

        const rectangle =
            dialog.getBoundingClientRect();

        const outside =

            event.clientX < rectangle.left ||

            event.clientX > rectangle.right ||

            event.clientY < rectangle.top ||

            event.clientY > rectangle.bottom;

        if (outside) {

            dialog.close();

        }

    });

});


/* =========================================
   PROJECT MANAGEMENT
========================================= */

function renderProjects() {

    const query = $("#project-search")
        .value.trim().toLowerCase();

    const filter = $("#project-filter").value;

    const filtered = state.projects.filter(project => {

        const searchable =

            `${project.name} ${project.description} ${project.category}`

                .toLowerCase();

        const matchesSearch =
            searchable.includes(query);

        const matchesFilter =

            filter === "all" ||

            getProjectStats(project.id).status === filter;

        return matchesSearch && matchesFilter;

    });

    $("#project-count").textContent =

        `${filtered.length} of ${state.projects.length} projects`;

    const container = $("#project-list");

    if (!filtered.length) {

        container.innerHTML = `

            <div class="empty-state">

                <h3>No projects found</h3>

                <p>
                    Create a project or adjust your search filters.
                </p>

            </div>

        `;

        return;

    }

    container.innerHTML = filtered.map(project => {

        const stats =
            getProjectStats(project.id);

        const projectStatus =

            stats.status === "completed"

                ? "done"

                : stats.status === "active"

                    ? "progress"

                    : "todo";

        const projectStatusLabel =

            stats.status === "pending"

                ? "Not Started"

                : STATUS_NAMES[projectStatus];

        return `

            <article class="project-card">

                <div class="project-card-top">

                    <div class="project-symbol">▦</div>

                    <span class="status-badge status-${projectStatus}">
                        ${projectStatusLabel}
                    </span>

                </div>

                <div>

                    <h3>${escapeHTML(project.name)}</h3>

                    <p>${escapeHTML(project.description)}</p>

                </div>

                <div class="project-meta">

                    <span>
                        ${escapeHTML(project.category)}
                    </span>

                    <span>
                        Due ${escapeHTML(formatDate(project.deadline))}
                    </span>

                </div>

                <div class="progress-block">

                    <div class="progress-info">

                        <span>
                            ${stats.completed}/${stats.total} tasks
                        </span>

                        <strong>
                            ${stats.percentage}%
                        </strong>

                    </div>

                    <div class="progress-track"
                        role="progressbar"
                        aria-label="Project completion"
                        aria-valuemin="0"
                        aria-valuemax="100"
                        aria-valuenow="${stats.percentage}">

                        <div class="progress-fill"
                            style="width: ${stats.percentage}%">
                        </div>

                    </div>

                </div>

                <div class="project-footer">

                    <a href="tasks.html?project=${encodeURIComponent(project.id)}"
                        class="btn secondary small">
                        View Tasks →
                    </a>

                    <button type="button"
                        class="delete-btn"
                        data-delete-project="${escapeHTML(project.id)}">
                        Delete
                    </button>

                </div>

            </article>

        `;

    }).join("");

}

function initProjects() {

    renderProjects();

    $("#project-search").addEventListener(
        "input",
        renderProjects
    );

    $("#project-filter").addEventListener(
        "change",
        renderProjects
    );

    $("#add-project").addEventListener("click", () => {

        $("#project-form").reset();

        $("#project-deadline").value =
            dateAfter(7);

        $("#project-dialog").showModal();

    });

    $("#project-form").addEventListener(
        "submit",
        event => {

            event.preventDefault();

            const name = $("#project-name")
                .value.trim();

            const description = $("#project-description")
                .value.trim();

            if (name.length < 2 || !description) {

                showToast(
                    "Please enter a valid project name and description.",
                    "error"
                );

                return;

            }

            state.projects.unshift({

                id: createId(),

                name,

                description,

                category:
                    $("#project-category").value,

                deadline:
                    $("#project-deadline").value

            });

            persist("Project created successfully.");

            $("#project-dialog").close();

            event.target.reset();

            $("#project-search").value = "";

            $("#project-filter").value = "all";

            renderProjects();

        }
    );

    $("#project-list").addEventListener(
        "click",
        event => {

            const button = event.target.closest(
                "[data-delete-project]"
            );

            if (!button) {
                return;
            }

            const id = button.dataset.deleteProject;

            const project = findProject(id);

            if (!project) {
                return;
            }

            const confirmed = confirm(

                `Delete "${project.name}"?\n\n` +

                "All tasks associated with this project will also be deleted."

            );

            if (!confirmed) {
                return;
            }

            state.projects = state.projects.filter(
                project => project.id !== id
            );

            state.tasks = state.tasks.filter(
                task => task.projectId !== id
            );

            persist("Project and associated tasks deleted.");

            renderProjects();

        }
    );

}


/* =========================================
   TASK MANAGEMENT
========================================= */

function populateProjectOptions() {

    const options = state.projects.map(project => `

        <option value="${escapeHTML(project.id)}">
            ${escapeHTML(project.name)}
        </option>

    `).join("");

    $("#task-project").innerHTML = options;

    $("#task-project-filter").innerHTML = `

        <option value="all">All Projects</option>

        ${options}

    `;

}

function renderTasks() {

    const search = $("#task-search")
        .value.trim().toLowerCase();

    const projectFilter =
        $("#task-project-filter").value;

    const priorityFilter =
        $("#task-priority-filter").value;

    const filtered = state.tasks.filter(task => {

        const text =

            `${task.title} ${task.description} ${projectName(task.projectId)}`

                .toLowerCase();

        return (

            text.includes(search) &&

            (
                projectFilter === "all" ||
                task.projectId === projectFilter
            ) &&

            (
                priorityFilter === "all" ||
                task.priority === priorityFilter
            )

        );

    });

    Object.keys(STATUS_NAMES).forEach(status => {

        const tasks = filtered.filter(
            task => task.status === status
        );

        $(`#count-${status}`).textContent =
            tasks.length;

        const list = $(`#tasks-${status}`);

        if (!tasks.length) {

            list.innerHTML = `

                <div class="empty-state">
                    No tasks in this column.
                </div>

            `;

            return;

        }

        list.innerHTML = tasks.map(task => {

            const statusOptions =

                Object.entries(STATUS_NAMES)

                    .map(([value, label]) => `

                        <option value="${value}"
                            ${task.status === value ? "selected" : ""}>
                            ${label}
                        </option>

                    `).join("");

            return `

                <article class="task-card"
                    draggable="true"
                    data-task-id="${escapeHTML(task.id)}">

                    <div class="task-card-top">

                        ${priorityBadge(task.priority)}

                        <button class="delete-btn"
                            type="button"
                            data-delete-task="${escapeHTML(task.id)}"
                            aria-label="Delete ${escapeHTML(task.title)}">
                            ×
                        </button>

                    </div>

                    <h3>${escapeHTML(task.title)}</h3>

                    <p>
                        ${escapeHTML(task.description || "No description")}
                    </p>

                    <div class="task-project-name">
                        ▦ ${escapeHTML(projectName(task.projectId))}
                    </div>

                    <div class="task-date ${isOverdue(task) ? "overdue" : ""}">

                        ${isOverdue(task) ? "Overdue: " : "Due: "}

                        ${escapeHTML(formatDate(task.deadline))}

                    </div>

                    <select class="task-status-select"
                        data-change-task="${escapeHTML(task.id)}"
                        aria-label="Update task status">

                        ${statusOptions}

                    </select>

                </article>

            `;

        }).join("");

    });

}

function updateTaskStatus(id, status) {

    if (!Object.hasOwn(STATUS_NAMES, status)) {

        return;

    }

    const task = state.tasks.find(
        item => item.id === id
    );

    if (!task || task.status === status) {

        return;

    }

    task.status = status;

    persist(`Task moved to ${STATUS_NAMES[status]}.`);

    renderTasks();

}

function initTasks() {

    populateProjectOptions();

    // Support opening tasks for a specific project.

    const requestedProject = new URLSearchParams(
        window.location.search
    ).get("project");

    if (findProject(requestedProject)) {

        $("#task-project-filter").value =
            requestedProject;

    }

    renderTasks();

    $("#task-search").addEventListener(
        "input",
        renderTasks
    );

    $("#task-project-filter").addEventListener(
        "change",
        renderTasks
    );

    $("#task-priority-filter").addEventListener(
        "change",
        renderTasks
    );

    $("#add-task").addEventListener("click", () => {

        if (!state.projects.length) {

            showToast(
                "Create a project before adding tasks.",
                "error"
            );

            return;

        }

        $("#task-form").reset();

        const selectedProject =
            $("#task-project-filter").value;

        if (selectedProject !== "all") {

            $("#task-project").value =
                selectedProject;

        }

        $("#task-deadline").value =
            dateAfter(3);

        $("#task-dialog").showModal();

    });

    $("#task-form").addEventListener(
        "submit",
        event => {

            event.preventDefault();

            const title = $("#task-title")
                .value.trim();

            const projectId =
                $("#task-project").value;

            if (
                title.length < 2 ||
                !findProject(projectId)
            ) {

                showToast(
                    "Enter a valid task title and project.",
                    "error"
                );

                return;

            }

            state.tasks.push({

                id: createId(),

                title,

                description:
                    $("#task-description").value.trim(),

                projectId,

                priority:
                    $("#task-priority").value,

                deadline:
                    $("#task-deadline").value,

                status:
                    $("#task-status").value

            });

            persist("Task created successfully.");

            $("#task-dialog").close();

            event.target.reset();

            $("#task-search").value = "";

            $("#task-priority-filter").value = "all";

            $("#task-project-filter").value =
                projectId;

            renderTasks();

        }
    );

    const board = $(".kanban-board");

    // Delete tasks

    board.addEventListener("click", event => {

        const button = event.target.closest(
            "[data-delete-task]"
        );

        if (!button) {
            return;
        }

        const id = button.dataset.deleteTask;

        const task = state.tasks.find(
            item => item.id === id
        );

        if (!task) {
            return;
        }

        const confirmed = confirm(

            `Delete "${task.title}"?`

        );

        if (!confirmed) {
            return;
        }

        state.tasks = state.tasks.filter(
            item => item.id !== id
        );

        persist("Task deleted successfully.");

        renderTasks();

    });

    // Status dropdown for mobile and keyboard users

    board.addEventListener("change", event => {

        const select = event.target.closest(
            "[data-change-task]"
        );

        if (select) {

            updateTaskStatus(
                select.dataset.changeTask,
                select.value
            );

        }

    });

    // Drag-and-drop interaction

    let draggedId = null;

    board.addEventListener("dragstart", event => {

        const card = event.target.closest(
            ".task-card"
        );

        if (!card || !event.dataTransfer) {

            return;

        }

        if (event.target.closest("button, select")) {

            event.preventDefault();

            return;

        }

        draggedId = card.dataset.taskId;

        event.dataTransfer.setData(
            "text/plain",
            draggedId
        );

        event.dataTransfer.effectAllowed = "move";

        card.classList.add("dragging");

    });

    $$(".kanban-column").forEach(column => {

        column.addEventListener("dragover", event => {

            if (!draggedId) {
                return;
            }

            event.preventDefault();

            event.dataTransfer.dropEffect = "move";

            column.classList.add("drag-over");

        });

        column.addEventListener("dragleave", event => {

            if (!column.contains(event.relatedTarget)) {

                column.classList.remove("drag-over");

            }

        });

        column.addEventListener("drop", event => {

            event.preventDefault();

            column.classList.remove("drag-over");

            if (!draggedId) {
                return;
            }

            const id = draggedId;

            draggedId = null;

            $$(".task-card").forEach(card => {

                card.classList.remove("dragging");

            });

            updateTaskStatus(
                id,
                column.dataset.status
            );

        });

    });

    board.addEventListener("dragend", () => {

        draggedId = null;

        $$(".task-card").forEach(card => {

            card.classList.remove("dragging");

        });

        $$(".kanban-column").forEach(column => {

            column.classList.remove("drag-over");

        });

    });

}


/* =========================================
   CONTACT FORM AND VALIDATION
========================================= */

function initContact() {

    const form = $("#contact-form");

    const message = $("#contact-message");

    const counter = $("#character-count");

    const status = $("#contact-status");

    message.addEventListener("input", () => {

        counter.textContent =

            `${message.value.length} / 1000 characters`;

    });

    form.addEventListener("submit", event => {

        event.preventDefault();

        const name = $("#contact-name")
            .value.trim();

        const email = $("#contact-email")
            .value.trim();

        const subject =
            $("#contact-subject").value;

        const text = message.value.trim();

        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (name.length < 2) {

            showToast(
                "Please enter a valid name.",
                "error"
            );

            $("#contact-name").focus();

            return;

        }

        if (!emailPattern.test(email)) {

            showToast(
                "Please enter a valid email address.",
                "error"
            );

            $("#contact-email").focus();

            return;

        }

        if (!subject || text.length < 10) {

            showToast(
                "Select a subject and enter at least 10 message characters.",
                "error"
            );

            return;

        }

        const existing = storage.get(
            "nexora-feedback",
            []
        );

        const feedback = Array.isArray(existing)
            ? existing
            : [];

        feedback.push({

            id: createId(),

            name,

            email,

            subject,

            message: text,

            createdAt:
                new Date().toISOString()

        });

        const saved = storage.set(

            "nexora-feedback",

            feedback.slice(-20)

        );

        if (!saved) {

            status.textContent =
                "Feedback could not be saved.";

            showToast(
                "Browser storage is unavailable.",
                "error"
            );

            return;

        }

        status.textContent =

            "Thank you! Your feedback was saved locally. " +

            "No message was sent to a server.";

        showToast("Feedback saved successfully.");

        form.reset();

        counter.textContent =
            "0 / 1000 characters";

    });

    // Only one FAQ open at a time

    const faqItems = $$(".faq-list details");

    faqItems.forEach(item => {

        item.addEventListener("toggle", () => {

            if (item.open) {

                faqItems.forEach(other => {

                    if (other !== item) {

                        other.open = false;

                    }

                });

            }

        });

    });

}


/* =========================================
   PAGE INITIALISATION
========================================= */

switch (page) {

    case "dashboard":

        renderDashboard();

        break;

    case "projects":

        initProjects();

        break;

    case "tasks":

        initTasks();

        break;

    case "contact":

        initContact();

        break;

    default:

        break;

}


/* =========================================
   SYNCHRONISE DATA BETWEEN BROWSER TABS
========================================= */

window.addEventListener("storage", event => {

    if (event.key !== STORAGE_KEY) {

        return;

    }

    const updatedData = storage.get(STORAGE_KEY);

    if (
        !updatedData ||
        !Array.isArray(updatedData.projects) ||
        !Array.isArray(updatedData.tasks)
    ) {

        return;

    }

    state = updatedData;

    if (page === "dashboard") {

        renderDashboard();

    }

    if (page === "projects") {

        renderProjects();

    }

    if (page === "tasks") {

        const selected =
            $("#task-project-filter").value;

        populateProjectOptions();

        $("#task-project-filter").value =

            findProject(selected)

                ? selected

                : "all";

        renderTasks();

    }

});

console.info("Nexora workspace initialised successfully.");
