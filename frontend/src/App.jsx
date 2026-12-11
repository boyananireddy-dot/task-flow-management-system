
import { useEffect, useState } from "react";
import "./App.css";

import Login from "./pages/Login";
import Register from "./pages/Register";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("taskflow_token")
  );
  const [authChecking, setAuthChecking] = useState(true);
  const [showRegister, setShowRegister] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "Pending",
    priority: "Medium",
    due_date: "",
  });

  // TIME TRACKER
  const [seconds, setSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;

    const timer = setInterval(() => {
      setSeconds((previous) => previous + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timerRunning]);

  const formatTime = (value) => {
    const hours = Math.floor(value / 3600);
    const minutes = Math.floor((value % 3600) / 60);
    const secs = value % 60;

    return [hours, minutes, secs]
      .map((number) => String(number).padStart(2, "0"))
      .join(":");
  };

  // AUTHENTICATION
  async function fetchTasks(accessToken = token) {
    if (!accessToken) return;

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/tasks`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load your tasks.");
      }

      const data = await response.json();
      setTasks(data);
    } catch (err) {
      setError(err.message || "Unable to connect to backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function checkLogin() {
      if (!token) {
        setAuthChecking(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Session expired");
        }

        await fetchTasks(token);
      } catch {
        localStorage.removeItem("taskflow_token");
        setToken(null);
        setTasks([]);
      } finally {
        setAuthChecking(false);
      }
    }

    checkLogin();
  }, [token]);

  function handleLogin(accessToken) {
    localStorage.setItem("taskflow_token", accessToken);
    setToken(accessToken);
  }

  function handleLogout() {
    localStorage.removeItem("taskflow_token");
    setToken(null);
    setTasks([]);
    setTimerRunning(false);
    setSeconds(0);
  }

  // TASK FORM
  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  function openCreateModal() {
    setEditingTask(null);
    setForm({
      title: "",
      description: "",
      status: "Pending",
      priority: "Medium",
      due_date: "",
    });
    setShowModal(true);
  }

  function openEditModal(task) {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || "",
      status: task.status,
      priority: task.priority,
      due_date: task.due_date || "",
    });
    setShowModal(true);
  }

  async function saveTask(event) {
    event.preventDefault();

    const isEditing = Boolean(editingTask);

    try {
      const response = await fetch(
        isEditing
          ? `${API_URL}/tasks/${editingTask.id}`
          : `${API_URL}/tasks`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...form,
            due_date: form.due_date || null,
          }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || "Unable to save task.");
      }

      setShowModal(false);
      setEditingTask(null);
      await fetchTasks();
    } catch (err) {
      alert(err.message || "Unable to save task.");
    }
  }

  async function updateStatus(task) {
    const newStatus =
      task.status === "Completed" ? "Pending" : "Completed";

    try {
      const response = await fetch(`${API_URL}/tasks/${task.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error("Unable to update task.");
      }

      await fetchTasks();
    } catch (err) {
      alert(err.message || "Unable to update task.");
    }
  }

  async function deleteTask(id) {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/tasks/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to delete task.");
      }

      await fetchTasks();
    } catch (err) {
      alert(err.message || "Unable to delete task.");
    }
  }

  // TASK CALCULATIONS
  const today = new Date().toLocaleDateString("en-CA");

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  );

  const pendingTasks = tasks.filter(
    (task) => task.status !== "Completed"
  );

  const overdueTasks = pendingTasks.filter(
    (task) => task.due_date && task.due_date < today
  );

  const activeTasks = pendingTasks.filter(
    (task) => !task.due_date || task.due_date >= today
  );

  const completionRate = tasks.length
    ? Math.round((completedTasks.length / tasks.length) * 100)
    : 0;

  const filteredTasks = tasks.filter((task) =>
    `${task.title} ${task.description || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const priorityCounts = {
    High: tasks.filter((task) => task.priority === "High").length,
    Medium: tasks.filter((task) => task.priority === "Medium").length,
    Low: tasks.filter((task) => task.priority === "Low").length,
  };

  const calendarTasks = [...filteredTasks]
    .filter((task) => task.due_date)
    .sort((a, b) => a.due_date.localeCompare(b.due_date));

  const upcomingTasks = calendarTasks.filter(
    (task) => task.due_date >= today && task.status !== "Completed"
  );

  const pageItems = [
    { name: "Dashboard", icon: "▦" },
    { name: "Tasks", icon: "☷" },
    { name: "Calendar", icon: "▣" },
    { name: "Analytics", icon: "▥" },
  ];

  if (authChecking) {
    return (
      <div className="loading-screen">
        <div className="loading-logo">T</div>
        <h2>TASK FLOW</h2>
        <p>Preparing your workspace...</p>
      </div>
    );
  }

  if (!token && showRegister) {
    return (
      <Register onShowLogin={() => setShowRegister(false)} />
    );
  }

  if (!token) {
    return (
      <Login
        onLogin={handleLogin}
        onShowRegister={() => setShowRegister(true)}
      />
    );
  }

  return (
    <div className="luxury-app">

      {/* SIDEBAR */}
      <aside className="luxury-sidebar">
        <div className="luxury-brand">
          <div className="luxury-logo">T</div>
          <div>
            <h2>TASK FLOW</h2>
            <span>PRODUCTIVITY SUITE</span>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="luxury-nav">
          {pageItems.map((item) => (
            <button
              key={item.name}
              className={`luxury-nav-item ${
                activePage === item.name ? "selected" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
              {item.name === "Tasks" && (
                <span className="nav-badge">{tasks.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-label general-label">GENERAL</div>

        <nav className="luxury-nav">
          <button
            className="luxury-nav-item"
            onClick={() => setActivePage("Settings")}
          >
            <span className="nav-icon">⚙</span>
            Settings
          </button>

          <button
            className="luxury-nav-item"
            onClick={() =>
              alert("Task Flow helps you organize your daily work.")
            }
          >
            <span className="nav-icon">?</span>
            Help & Support
          </button>

          <button
            className="luxury-nav-item logout-link"
            onClick={handleLogout}
          >
            <span className="nav-icon">↪</span>
            Logout
          </button>
        </nav>

        <div className="sidebar-spacer"></div>

        <div className="gold-sidebar-card">
          <div className="gold-card-symbol">✦</div>
          <span>YOUR DAILY MOTIVATION</span>
          <h3>Dream big. Work smart.</h3>
          <p>Every completed task brings you one step closer to your goals.</p>
          <div className="gold-card-line"></div>
          <small>MAKE EVERY MOMENT COUNT.</small>
        </div>

        <div className="sidebar-version">TASK FLOW · VERSION 3.0</div>
      </aside>

      {/* MAIN AREA */}
      <main className="luxury-main">

        {/* TOP BAR */}
        <header className="luxury-topbar">
          <div className="topbar-search">
            <span>⌕</span>
            <input
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <kbd>⌘ F</kbd>
          </div>

          <div className="topbar-right">
            <button
              className="top-icon-button"
              title="Refresh tasks"
              onClick={() => fetchTasks()}
            >
              ↻
            </button>

            <div className="topbar-divider"></div>

            <div className="account-avatar">T</div>
            <div className="account-details">
              <strong>My Workspace</strong>
              <span>Personal Account</span>
            </div>

            <button
              className="account-logout"
              onClick={handleLogout}
              title="Logout"
            >
              ⌄
            </button>
          </div>
        </header>

        {/* PAGE HEADING */}
        <section className="luxury-heading">
          <div>
            <span className="heading-eyebrow">YOUR PERSONAL WORKSPACE</span>
            <h1>{activePage}</h1>
            <p>
              Plan, prioritize, and accomplish your tasks with ease.
            </p>
          </div>

          <div className="heading-actions">
            <button
              className="gold-primary-button"
              onClick={openCreateModal}
            >
              <span>＋</span> Add Task
            </button>
            <button
              className="gold-outline-button"
              onClick={() => setActivePage("Analytics")}
            >
              View Analytics
            </button>
          </div>
        </section>

        {error && <div className="luxury-error">{error}</div>}

        {/* DASHBOARD */}
        {activePage === "Dashboard" && (
          <>
            <section className="luxury-stats">
              <div className="luxury-stat-card stat-total">
                <div className="stat-card-top">
                  <span>Total Tasks</span>
                  <span className="stat-round-icon">↗</span>
                </div>
                <h2>{tasks.length}</h2>
                <p>All your tasks</p>
              </div>

              <div className="luxury-stat-card stat-completed">
                <div className="stat-card-top">
                  <span>Completed</span>
                  <span className="stat-round-icon">✓</span>
                </div>
                <h2>{completedTasks.length}</h2>
                <p>Successfully finished</p>
              </div>

              <div className="luxury-stat-card stat-active">
                <div className="stat-card-top">
                  <span>Running</span>
                  <span className="stat-round-icon">◷</span>
                </div>
                <h2>{activeTasks.length}</h2>
                <p>Current active tasks</p>
              </div>

              <div className="luxury-stat-card stat-overdue">
                <div className="stat-card-top">
                  <span>Overdue</span>
                  <span className="stat-round-icon">!</span>
                </div>
                <h2>{overdueTasks.length}</h2>
                <p>Past their due date</p>
              </div>
            </section>

            {/* ANALYTICS AND TIMER */}
            <section className="luxury-middle-grid">
              <div className="luxury-panel analytics-panel">
                <div className="panel-heading">
                  <div>
                    <span className="panel-eyebrow">PERFORMANCE</span>
                    <h2>Task Analytics</h2>
                  </div>
                  <span className="gold-pill">LIVE DATA</span>
                </div>

                <div className="analytics-content">
                  <div className="completion-display">
                    <div
                      className="completion-ring"
                      style={{
                        background: `conic-gradient(#d8ae62 ${completionRate}%, #343139 ${completionRate}% 100%)`,
                      }}
                    >
                      <div className="ring-inner">
                        <strong>{completionRate}%</strong>
                        <span>COMPLETED</span>
                      </div>
                    </div>
                  </div>

                  <div className="analytics-legend">
                    <div>
                      <span className="legend-dot gold-dot"></span>
                      <span>Completed</span>
                      <strong>{completedTasks.length}</strong>
                    </div>
                    <div>
                      <span className="legend-dot grey-dot"></span>
                      <span>Pending</span>
                      <strong>{pendingTasks.length}</strong>
                    </div>
                    <div>
                      <span className="legend-dot red-dot"></span>
                      <span>Overdue</span>
                      <strong>{overdueTasks.length}</strong>
                    </div>
                  </div>
                </div>

                <div className="analytics-footer">
                  <span>YOUR PRODUCTIVITY OVERVIEW</span>
                  <span>{tasks.length} TOTAL TASKS</span>
                </div>
              </div>

              <div className="luxury-panel timer-panel">
                <div className="panel-heading">
                  <div>
                    <span className="panel-eyebrow">FOCUS SESSION</span>
                    <h2>Time Tracker</h2>
                  </div>
                  <span className="timer-symbol">◷</span>
                </div>

                <p className="timer-description">
                  Stay focused. Make progress.
                </p>

                <div className="timer-display">
                  {formatTime(seconds)}
                </div>

                <div className="timer-controls">
                  <button
                    className="timer-start"
                    onClick={() => setTimerRunning(!timerRunning)}
                  >
                    {timerRunning ? "Ⅱ  Pause" : "▶  Start"}
                  </button>

                  <button
                    className="timer-reset"
                    onClick={() => {
                      setTimerRunning(false);
                      setSeconds(0);
                    }}
                  >
                    ↻ Reset
                  </button>
                </div>

                <div className="timer-status">
                  <span className={timerRunning ? "live-dot" : ""}></span>
                  {timerRunning ? "SESSION IN PROGRESS" : "READY TO FOCUS"}
                </div>
              </div>
            </section>

            {/* TASKS AND PRIORITY */}
            <section className="luxury-bottom-grid">
              <div className="luxury-panel recent-panel">
                <div className="panel-heading">
                  <div>
                    <span className="panel-eyebrow">STAY ORGANIZED</span>
                    <h2>Recent Tasks</h2>
                  </div>
                  <button
                    className="text-gold-button"
                    onClick={() => setActivePage("Tasks")}
                  >
                    View All →
                  </button>
                </div>

                {loading ? (
                  <p className="luxury-empty">Loading tasks...</p>
                ) : filteredTasks.length === 0 ? (
                  <div className="luxury-empty">
                    <span>✧</span>
                    <p>No tasks yet. Create your first task!</p>
                  </div>
                ) : (
                  <div className="recent-task-list">
                    {[...filteredTasks].slice(0, 5).map((task) => (
                      <div className="recent-task" key={task.id}>
                        <div className="recent-task-icon">✦</div>
                        <div className="recent-task-info">
                          <strong>{task.title}</strong>
                          <span>
                            {task.due_date || "No due date"} · {task.priority} Priority
                          </span>
                        </div>
                        <span
                          className={`task-status ${
                            task.status === "Completed" ? "status-done" : "status-pending"
                          }`}
                        >
                          {task.status}
                        </span>
                        <button
                          className="task-edit-icon"
                          onClick={() => openEditModal(task)}
                          title="Edit task"
                        >
                          ✎
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="luxury-panel priority-panel">
                <div className="panel-heading">
                  <div>
                    <span className="panel-eyebrow">TASK DISTRIBUTION</span>
                    <h2>Priority Overview</h2>
                  </div>
                </div>

                {["High", "Medium", "Low"].map((priority) => (
                  <div className="priority-row" key={priority}>
                    <div className="priority-row-heading">
                      <span>{priority} Priority</span>
                      <strong>{priorityCounts[priority]}</strong>
                    </div>
                    <div className="priority-track">
                      <div
                        className={`priority-fill priority-${priority.toLowerCase()}`}
                        style={{
                          width: `${tasks.length ? (priorityCounts[priority] / tasks.length) * 100 : 0}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                ))}

                <div className="priority-note">
                  <span>✦</span>
                  <p>Organize important tasks and focus on what matters most.</p>
                </div>
              </div>
            </section>
          </>
        )}

        {/* TASK MANAGEMENT */}
        {activePage === "Tasks" && (
          <section className="luxury-panel full-page-panel">
            <div className="panel-heading">
              <div>
                <span className="panel-eyebrow">YOUR WORKSPACE</span>
                <h2>Manage Your Tasks</h2>
              </div>
              <span className="gold-pill">{filteredTasks.length} TASKS</span>
            </div>

            {loading ? (
              <p className="luxury-empty">Loading tasks...</p>
            ) : filteredTasks.length === 0 ? (
              <div className="luxury-empty">
                <span>✧</span>
                <p>No tasks found. Add your first task!</p>
              </div>
            ) : (
              <div className="full-task-list">
                {filteredTasks.map((task) => (
                  <article className="full-task-card" key={task.id}>
                    <div className="full-task-main">
                      <div className="task-gold-icon">✦</div>
                      <div>
                        <h3>{task.title}</h3>
                        <p>{task.description || "No description provided."}</p>
                        <div className="full-task-meta">
                          <span>◷ {task.due_date || "No due date"}</span>
                          <span className={`priority-text ${task.priority.toLowerCase()}`}>
                            {task.priority} Priority
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="full-task-actions">
                      <span className={`task-status ${task.status === "Completed" ? "status-done" : "status-pending"}`}>
                        {task.status}
                      </span>
                      <button onClick={() => updateStatus(task)}>
                        {task.status === "Completed" ? "Undo" : "Complete"}
                      </button>
                      <button onClick={() => openEditModal(task)}>Edit</button>
                      <button className="danger-action" onClick={() => deleteTask(task.id)}>
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* CALENDAR */}
        {activePage === "Calendar" && (
          <section className="luxury-panel full-page-panel">
            <div className="panel-heading">
              <div>
                <span className="panel-eyebrow">PLAN AHEAD</span>
                <h2>Task Calendar</h2>
              </div>
              <span className="gold-pill">{calendarTasks.length} SCHEDULED</span>
            </div>

            {calendarTasks.length === 0 ? (
              <div className="luxury-empty">
                <span>▣</span>
                <p>No scheduled tasks. Add due dates to your tasks to see them here.</p>
              </div>
            ) : (
              <div className="calendar-list">
                {calendarTasks.map((task) => (
                  <div className="calendar-item" key={task.id}>
                    <div className="calendar-date">
                      <strong>{new Date(`${task.due_date}T12:00:00`).getDate()}</strong>
                      <span>
                        {new Date(`${task.due_date}T12:00:00`).toLocaleString("en", { month: "short" }).toUpperCase()}
                      </span>
                    </div>
                    <div className="calendar-task-info">
                      <h3>{task.title}</h3>
                      <p>{task.description || "No description"}</p>
                    </div>
                    <span className={`task-status ${task.status === "Completed" ? "status-done" : "status-pending"}`}>
                      {task.status}
                    </span>
                    <button onClick={() => openEditModal(task)}>Edit</button>
                  </div>
                ))}
              </div>
            )}

            <p className="calendar-note">
              {upcomingTasks.length} upcoming unfinished tasks.
            </p>
          </section>
        )}

        {/* ANALYTICS */}
        {activePage === "Analytics" && (
          <section className="analytics-page-grid">
            <div className="luxury-panel analytics-large-card">
              <span className="panel-eyebrow">PERFORMANCE REPORT</span>
              <h2>Your Productivity</h2>

              <div className="large-completion">
                <strong>{completionRate}%</strong>
                <span>Overall completion rate</span>
              </div>

              <div className="large-progress-track">
                <div style={{ width: `${completionRate}%` }}></div>
              </div>

              <div className="analytics-summary">
                <div>
                  <strong>{completedTasks.length}</strong>
                  <span>Completed tasks</span>
                </div>
                <div>
                  <strong>{pendingTasks.length}</strong>
                  <span>Pending tasks</span>
                </div>
                <div>
                  <strong>{overdueTasks.length}</strong>
                  <span>Overdue tasks</span>
                </div>
              </div>
            </div>

            <div className="luxury-panel">
              <span className="panel-eyebrow">PRIORITY REPORT</span>
              <h2>Task Priorities</h2>

              {["High", "Medium", "Low"].map((priority) => (
                <div className="priority-row" key={priority}>
                  <div className="priority-row-heading">
                    <span>{priority}</span>
                    <strong>{priorityCounts[priority]}</strong>
                  </div>
                  <div className="priority-track">
                    <div
                      className={`priority-fill priority-${priority.toLowerCase()}`}
                      style={{
                        width: `${tasks.length ? (priorityCounts[priority] / tasks.length) * 100 : 0}%`,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SETTINGS */}
        {activePage === "Settings" && (
          <section className="luxury-panel full-page-panel settings-panel">
            <span className="panel-eyebrow">PERSONAL WORKSPACE</span>
            <h2>Settings</h2>
            <p>Manage your Task Flow workspace.</p>

            <div className="settings-item">
              <div>
                <strong>Account session</strong>
                <span>Your account is currently logged in.</span>
              </div>
              <button onClick={handleLogout}>Logout</button>
            </div>

            <div className="settings-item">
              <div>
                <strong>Workspace theme</strong>
                <span>Black and gold luxury edition.</span>
              </div>
              <span className="gold-pill">ACTIVE</span>
            </div>
          </section>
        )}

        <footer className="luxury-footer">
          <span>✦ TASK FLOW</span>
          <span>FOCUS · ORGANIZE · ACHIEVE</span>
        </footer>
      </main>

      {/* CREATE / EDIT TASK MODAL */}
      {showModal && (
        <div
          className="luxury-modal-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setShowModal(false);
            }
          }}
        >
          <div className="luxury-modal">
            <div className="modal-top">
              <div>
                <span className="panel-eyebrow">TASK MANAGEMENT</span>
                <h2>{editingTask ? "Edit Task" : "Create New Task"}</h2>
                <p>Make your next achievement happen.</p>
              </div>
              <button
                className="modal-close-button"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={saveTask}>
              <label>Task Title</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter your task title"
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe your task..."
              />

              <div className="luxury-form-row">
                <div>
                  <label>Priority</label>
                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleChange}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label>Due Date</label>
                  <input
                    type="date"
                    name="due_date"
                    value={form.due_date}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="luxury-modal-actions">
                <button
                  type="button"
                  className="modal-cancel"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="gold-primary-button">
                  ✦ {editingTask ? "Save Changes" : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
