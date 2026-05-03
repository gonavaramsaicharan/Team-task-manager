import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/useAuthStore.js';
import { useDataStore } from '../store/useDataStore.js';
import TiltCard from '../components/TiltCard.jsx';
import { Plus, ChevronRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const COLUMNS = ['Todo', 'In Progress', 'Completed'];

const colConfig = {
  'Todo':        { dot: '#60a5fa', badge: 'rgba(96,165,250,0.12)', badgeText: '#60a5fa' },
  'In Progress': { dot: '#c9a84c', badge: 'rgba(201,168,76,0.12)',  badgeText: '#c9a84c' },
  'Completed':   { dot: '#10b981', badge: 'rgba(16,185,129,0.12)', badgeText: '#10b981' },
};

const priorityConfig = {
  Urgent: { bg: 'rgba(244,63,94,0.14)',  color: '#f43f5e' },
  High:   { bg: 'rgba(251,146,60,0.14)', color: '#fb923c' },
  Medium: { bg: 'rgba(201,168,76,0.14)', color: '#c9a84c' },
  Low:    { bg: 'rgba(142,138,152,0.14)',color: '#8e8a98' },
};

export default function Tasks() {
  const { user } = useAuthStore();
  const { tasks, projects, addTask, updateTask } = useDataStore();
  const isAdmin = user?.role === 'admin';

  const visibleTasks = isAdmin
    ? tasks
    : tasks.filter((t) => t.assignee?.id === user?.id);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '', description: '', project: projects[0]?._id || '', priority: 'Medium',
  });

  useEffect(() => {
    if (projects.length > 0 && !newTask.project) {
      setNewTask((prev) => ({ ...prev, project: projects[0]._id }));
    }
  }, [projects]);

  const handleCreateTask = (e) => {
    e.preventDefault();
    addTask({ ...newTask, status: 'Todo', assignee: { name: user?.name, id: user?.id } });
    setIsModalOpen(false);
    setNewTask({ title: '', description: '', project: projects[0]?._id || '', priority: 'Medium' });
  };

  const handleStatusUpdate = (id, currentStatus) => {
    const next = COLUMNS[(COLUMNS.indexOf(currentStatus) + 1) % COLUMNS.length];
    updateTask(id, { status: next });
  };

  const inputStyle = {
    width: '100%', boxSizing: 'border-box',
    background: 'rgba(0,0,0,0.35)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 12, padding: '12px 16px',
    color: '#f0ece4', fontFamily: 'Inter, sans-serif', fontSize: 14,
    outline: 'none', transition: 'border-color 0.25s, box-shadow 0.25s',
  };
  const focusInput = (e) => {
    e.target.style.borderColor = 'rgba(201,168,76,0.45)';
    e.target.style.boxShadow = '0 0 0 3px rgba(201,168,76,0.1)';
  };
  const blurInput = (e) => {
    e.target.style.borderColor = 'rgba(255,255,255,0.08)';
    e.target.style.boxShadow = 'none';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, height: '100%' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexShrink: 0 }}>
        <div>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 38, fontWeight: 700, color: '#f0ece4', margin: 0, lineHeight: 1.1 }}>
            Tasks
          </h1>
          <p style={{ color: '#8e8a98', fontSize: 14, margin: '8px 0 0' }}>
            {isAdmin ? 'Manage and track all tasks across the team.' : 'Your assigned tasks — click › to advance status.'}
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn-gold"
            style={{ padding: '11px 22px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <Plus size={16} />
            New Task
          </button>
        )}
      </div>

      {/* Kanban columns */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18, flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {COLUMNS.map((col) => {
          const cfg = colConfig[col];
          const colTasks = visibleTasks.filter((t) => t.status === col);
          return (
            <div key={col} style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              {/* Column header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, paddingBottom: 12, borderBottom: '1px solid rgba(255,255,255,0.05)', flexShrink: 0 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: cfg.dot, boxShadow: `0 0 8px ${cfg.dot}` }} />
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#8e8a98', flex: 1 }}>
                  {col}
                </span>
                <div style={{ padding: '2px 9px', borderRadius: 100, background: cfg.badge, border: `1px solid ${cfg.badgeText}25` }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: cfg.badgeText }}>{colTasks.length}</span>
                </div>
              </div>

              {/* Task list */}
              <div className="custom-scrollbar" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, paddingRight: 4, paddingBottom: 8 }}>
                {colTasks.length === 0 && (
                  <div style={{ textAlign: 'center', marginTop: 32, color: '#4a4658', fontSize: 12 }}>
                    No tasks
                  </div>
                )}
                {colTasks.map((task, i) => {
                  const projectObj = projects.find((p) => p._id === task.project);
                  const pCfg = priorityConfig[task.priority] || priorityConfig.Medium;
                  return (
                    <motion.div
                      key={task._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                    >
                      <TiltCard>
                        <div style={{ padding: '14px 15px' }}>
                          {/* Priority + advance button */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                            <div style={{ padding: '2px 9px', borderRadius: 100, background: pCfg.bg }}>
                              <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: pCfg.color }}>
                                {task.priority || 'Medium'}
                              </span>
                            </div>
                            <button
                              title="Advance to next status"
                              onClick={() => handleStatusUpdate(task._id, task.status)}
                              style={{
                                background: 'rgba(201,168,76,0.07)', border: '1px solid rgba(201,168,76,0.15)',
                                borderRadius: 8, width: 26, height: 26,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                cursor: 'pointer', color: '#c9a84c', transition: 'all 0.2s',
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'rgba(201,168,76,0.18)';
                                e.currentTarget.style.boxShadow = '0 0 10px rgba(201,168,76,0.2)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'rgba(201,168,76,0.07)';
                                e.currentTarget.style.boxShadow = 'none';
                              }}
                            >
                              <ChevronRight size={13} />
                            </button>
                          </div>

                          {/* Title */}
                          <p style={{ fontSize: 13, fontWeight: 600, color: '#f0ece4', margin: '0 0 12px', lineHeight: 1.45, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            {task.title}
                          </p>

                          {/* Footer: assignee + project */}
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                              <div style={{
                                width: 22, height: 22, borderRadius: 7, flexShrink: 0,
                                background: `linear-gradient(135deg, hsl(${((task.assignee?.name?.charCodeAt(0) ?? 0) * 7) % 360},60%,50%), hsl(${(((task.assignee?.name?.charCodeAt(0) ?? 0) * 7) + 120) % 360},60%,40%))`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 9, fontWeight: 700, color: '#fff',
                                border: '1.5px solid rgba(255,255,255,0.12)',
                              }}>
                                {task.assignee?.name?.charAt(0)?.toUpperCase() || '?'}
                              </div>
                              {isAdmin && (
                                <span style={{ fontSize: 11, color: '#8e8a98', maxWidth: 72, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {task.assignee?.name || 'Unassigned'}
                                </span>
                              )}
                            </div>
                            {projectObj && (
                              <span style={{ fontSize: 10, color: '#4a4658', maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {projectObj.name}
                              </span>
                            )}
                          </div>
                        </div>
                      </TiltCard>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Task Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div
              initial={{ scale: 0.95, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 20, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              style={{
                position: 'relative', width: '100%', maxWidth: 440,
                background: 'rgba(10,8,22,0.95)',
                border: '1px solid rgba(201,168,76,0.18)',
                borderRadius: 22, padding: '32px 32px',
                backdropFilter: 'blur(32px)',
                boxShadow: '0 24px 80px rgba(0,0,0,0.7), 0 0 40px rgba(201,168,76,0.07)',
              }}
            >
              <button
                onClick={() => setIsModalOpen(false)}
                style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#8e8a98' }}
              >
                <X size={14} />
              </button>

              <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 700, color: '#f0ece4', margin: '0 0 6px' }}>
                New Task
              </h2>
              <p style={{ color: '#8e8a98', fontSize: 13, margin: '0 0 24px' }}>Add a task to the board.</p>

              <form onSubmit={handleCreateTask} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label className="label">Title</label>
                  <input
                    type="text" required
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    style={inputStyle} placeholder="e.g. Design homepage mockup"
                    onFocus={focusInput} onBlur={blurInput}
                  />
                </div>
                <div>
                  <label className="label">Description</label>
                  <textarea
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    style={{ ...inputStyle, minHeight: 80, resize: 'none' }}
                    placeholder="Optional details..."
                    onFocus={focusInput} onBlur={blurInput}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label className="label">Project</label>
                    <select
                      required value={newTask.project}
                      onChange={(e) => setNewTask({ ...newTask, project: e.target.value })}
                      style={{ ...inputStyle, appearance: 'none', WebkitAppearance: 'none', cursor: 'pointer' }}
                      onFocus={focusInput} onBlur={blurInput}
                    >
                      {projects.map((p) => (
                        <option key={p._id} value={p._id} style={{ background: '#0a0816' }}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Priority</label>
                    <select
                      value={newTask.priority}
                      onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                      style={{ ...inputStyle, appearance: 'none', WebkitAppearance: 'none', cursor: 'pointer' }}
                      onFocus={focusInput} onBlur={blurInput}
                    >
                      {['Low', 'Medium', 'High', 'Urgent'].map(p => (
                        <option key={p} style={{ background: '#0a0816' }}>{p}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                  <button type="button" onClick={() => setIsModalOpen(false)} className="btn-ghost" style={{ flex: 1, padding: '13px 20px', fontSize: 14 }}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-gold" style={{ flex: 1, padding: '13px 20px', fontSize: 14 }}>
                    Create Task
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}


