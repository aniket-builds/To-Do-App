import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Simple To-Do Task Manager
// - Add / Edit / Delete tasks
// - Mark Complete / Toggle
// - Filter: All / Active / Completed
// - User-specific task lists using localStorage per username

export default function TodoTaskManagerApp() {
  const [username, setUsername] = useState(() => {
    return localStorage.getItem("ttm_username") || "";
  });

  const [loginName, setLoginName] = useState(username);
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [editingTask, setEditingTask] = useState(null);

  // helper localStorage key for current user
  const tasksKey = username ? `ttm_tasks_${username}` : null;

  // load tasks when username changes
  useEffect(() => {
    if (!username) return;
    const raw = localStorage.getItem(tasksKey);
    try {
      const parsed = raw ? JSON.parse(raw) : [];
      setTasks(parsed);
    } catch (e) {
      setTasks([]);
    }
  }, [username]);

  // save tasks whenever changed
  useEffect(() => {
    if (!username) return;
    localStorage.setItem(tasksKey, JSON.stringify(tasks));
  }, [tasks, username]);

  function handleLogin(e) {
    e.preventDefault();
    const trimmed = (loginName || "").trim();
    if (!trimmed) return alert("Please enter a username to continue.");
    setUsername(trimmed);
    localStorage.setItem("ttm_username", trimmed);
  }

  function handleLogout() {
    setUsername("");
    localStorage.removeItem("ttm_username");
    setTasks([]);
  }

  function addTask(e) {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
    const newTask = {
      id: Date.now().toString(),
      title: t,
      description: desc.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTasks(prev => [newTask, ...prev]);
    setTitle("");
    setDesc("");
  }

  function startEdit(task) {
    setEditingTask(task);
  }

  function saveEdit(updated) {
    setTasks(prev => prev.map(t => (t.id === updated.id ? updated : t)));
    setEditingTask(null);
  }

  function deleteTask(id) {
    if (!confirm("Delete this task?")) return;
    setTasks(prev => prev.filter(t => t.id !== id));
  }

  function toggleComplete(id) {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }

  function filteredTasks() {
    if (filter === "active") return tasks.filter(t => !t.completed);
    if (filter === "completed") return tasks.filter(t => t.completed);
    return tasks;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6 flex items-start justify-center">
      <div className="w-full max-w-4xl">
        <header className="mb-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-extrabold">To‑Do Task Manager</h1>
            <div className="text-sm text-slate-600">Simple React + localStorage</div>
          </div>

          {!username ? (
            <form onSubmit={handleLogin} className="mt-4 flex gap-2">
              <input
                className="w-full px-3 py-2 border rounded shadow-sm" 
                placeholder="Enter username (this creates a user-specific list)"
                value={loginName}
                onChange={e => setLoginName(e.target.value)}
              />
              <button className="px-4 py-2 rounded bg-sky-600 text-white">Sign In</button>
            </form>
          ) : (
            <div className="mt-4 flex items-center justify-between gap-4">
              <div className="text-sm">Signed in as <strong>{username}</strong></div>
              <div className="flex gap-2">
                <button
                  className="px-3 py-1 rounded border"
                  onClick={() => {
                    const name = prompt("Switch user - enter username:", username);
                    if (name && name.trim()) {
                      setUsername(name.trim());
                      localStorage.setItem("ttm_username", name.trim());
                    }
                  }}
                >Switch</button>
                <button className="px-3 py-1 rounded border" onClick={handleLogout}>Logout</button>
              </div>
            </div>
          )}
        </header>

        {username && (
          <main className="bg-white shadow-lg rounded-lg p-6">
            <section className="mb-4">
              <form onSubmit={addTask} className="grid sm:grid-cols-3 gap-3">
                <input
                  className="sm:col-span-2 px-3 py-2 border rounded"
                  placeholder="Task title"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                />
                <div className="flex gap-2">
                  <input
                    className="flex-1 px-3 py-2 border rounded"
                    placeholder="Short description (optional)"
                    value={desc}
                    onChange={e => setDesc(e.target.value)}
                  />
                  <button className="px-4 py-2 rounded bg-emerald-600 text-white">Add</button>
                </div>
              </form>
            </section>

            <section className="mb-4 flex items-center justify-between">
              <div className="flex gap-2">
                <FilterButton active={filter === "all"} onClick={() => setFilter("all")}>All</FilterButton>
                <FilterButton active={filter === "active"} onClick={() => setFilter("active")}>Active</FilterButton>
                <FilterButton active={filter === "completed"} onClick={() => setFilter("completed")}>Completed</FilterButton>
              </div>

              <div className="text-sm text-slate-600">{tasks.length} task(s) • {tasks.filter(t => t.completed).length} completed</div>
            </section>

            <section>
              <AnimatePresence>
                {filteredTasks().length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center py-10 text-slate-500"
                  >
                    No tasks to show.
                  </motion.div>
                ) : (
                  filteredTasks().map(task => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="border-b last:border-b-0 py-3 flex items-start gap-4"
                    >
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleComplete(task.id)}
                      />

                      <div className="flex-1">
                        <div className={`flex items-center justify-between gap-4 ${task.completed ? 'opacity-60' : ''}`}>
                          <div>
                            <div className="font-medium text-lg">{task.title}</div>
                            {task.description && <div className="text-sm text-slate-500">{task.description}</div>}
                          </div>

                          <div className="flex gap-2">
                            <button className="px-2 py-1 text-sm border rounded" onClick={() => startEdit(task)}>Edit</button>
                            <button className="px-2 py-1 text-sm border rounded" onClick={() => deleteTask(task.id)}>Delete</button>
                          </div>
                        </div>
                        <div className="text-xs text-slate-400 mt-1">Created: {new Date(task.createdAt).toLocaleString()}</div>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </section>
          </main>
        )}

        {/* Edit Modal (simple) */}
        <AnimatePresence>
          {editingTask && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.95 }}
                className="w-full max-w-xl bg-white rounded-lg shadow-lg p-6"
              >
                <h3 className="text-xl font-semibold mb-3">Edit Task</h3>
                <EditForm
                  task={editingTask}
                  onCancel={() => setEditingTask(null)}
                  onSave={saveEdit}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <footer className="mt-4 text-xs text-slate-500 text-center">User-specific tasks are saved to your browser's localStorage per username.</footer>
      </div>
    </div>
  );
}

function FilterButton({ children, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 rounded ${active ? 'bg-sky-600 text-white' : 'border'}`}
    >
      {children}
    </button>
  );
}

function EditForm({ task, onSave, onCancel }) {
  const [t, setT] = useState(task.title);
  const [d, setD] = useState(task.description || "");
  const [completed, setCompleted] = useState(!!task.completed);

  function submit(e) {
    e.preventDefault();
    const trimmed = t.trim();
    if (!trimmed) return alert("Title cannot be empty");
    onSave({ ...task, title: trimmed, description: d.trim(), completed });
  }

  return (
    <form onSubmit={submit} className="grid gap-3">
      <input value={t} onChange={e => setT(e.target.value)} className="px-3 py-2 border rounded" />
      <textarea value={d} onChange={e => setD(e.target.value)} className="px-3 py-2 border rounded" rows={3} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={completed} onChange={e => setCompleted(e.target.checked)} /> Mark completed</label>
      <div className="flex justify-end gap-2">
        <button type="button" className="px-3 py-1 border rounded" onClick={onCancel}>Cancel</button>
        <button className="px-3 py-1 bg-emerald-600 text-white rounded">Save</button>
      </div>
    </form>
  );
}
