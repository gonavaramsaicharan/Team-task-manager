import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore.js';
import { useDataStore } from '../store/useDataStore.js';
import TiltCard from '../components/TiltCard.jsx';
import { CheckSquare, Briefcase, X, Shield, User, Users as UsersIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// assignMode: 'task' | 'project' | null
const hue = (name) => (name.charCodeAt(0) * 7) % 360;

export default function Users() {
  const { user: currentUser } = useAuthStore();
  const { members, projects, tasks, addTask, assignProject, deduplicateMembers } = useDataStore();

  useEffect(() => { deduplicateMembers(); }, []);

  const [selectedMember, setSelectedMember] = useState(null);
  const [assignMode, setAssignMode] = useState(null);
  const [newTask, setNewTask] = useState({ title: '', description: '', project: projects[0]?._id || '', priority: 'Medium' });
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?._id || '');
  const isAdmin = currentUser?.role === 'admin';

  const openAssign = (member, mode) => {
    setSelectedMember(member);
    setAssignMode(mode);
    setNewTask({ title: '', description: '', project: projects[0]?._id || '', priority: 'Medium' });
    setSelectedProjectId(projects[0]?._id || '');
  };
  const closeModal = () => { setSelectedMember(null); setAssignMode(null); };

  const handleAssignTask = (e) => {
    e.preventDefault();
    if (!selectedMember) return;
    addTask({ ...newTask, status: 'Todo', assignee: { name: selectedMember.name, id: selectedMember.id } });
    closeModal();
  };
  const handleAssignProject = (e) => {
    e.preventDefault();
    if (!selectedMember || !selectedProjectId) return;
    assignProject(selectedProjectId, selectedMember.id);
    closeModal();
  };

  const memberTaskCount = (id) => tasks.filter((t) => t.assignee?.id === id).length;
  const memberProjectCount = (id) => projects.filter((p) => p.members.includes(id)).length;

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 38, fontWeight: 700, color: '#f0ece4', margin: 0, lineHeight: 1.1 }}>
            Team
          </h1>
          <p style={{ color: '#8e8a98', fontSize: 14, margin: '8px 0 0' }}>
            {isAdmin ? 'Manage team members and assign tasks or projects.' : 'View your team members.'}
          </p>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 7,
          padding: '8px 14px', borderRadius: 100,
          background: isAdmin ? 'rgba(201,168,76,0.08)' : 'rgba(139,92,246,0.08)',
          border: `1px solid ${isAdmin ? 'rgba(201,168,76,0.2)' : 'rgba(139,92,246,0.2)'}`,
        }}>
          <Shield size={13} color={isAdmin ? '#c9a84c' : '#8b5cf6'} />
          <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: isAdmin ? '#c9a84c' : '#8b5cf6' }}>
            {currentUser?.role}
          </span>
        </div>
      </div>

      {/* Stats strip */}
      <div style={{ display: 'flex', gap: 12 }}>
        {[
          { label: 'Total Members', value: members.length, color: '#c9a84c' },
          { label: 'Total Tasks', value: tasks.length, color: '#60a5fa' },
          { label: 'Projects', value: projects.length, color: '#8b5cf6' },
        ].map((s) => (
          <div key={s.label} style={{
            padding: '12px 20px', borderRadius: 14,
            background: 'rgba(14,11,28,0.7)', border: '1px solid rgba(255,255,255,0.06)',
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <span style={{ fontSize: 24, fontWeight: 700, fontFamily: "'Cormorant Garamond', serif", color: s.color }}>{s.value}</span>
            <span style={{ fontSize: 12, color: '#8e8a98' }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Member grid */}
      {members.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 260, gap: 14 }}>
          <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(201,168,76,0.07)', border: '1px solid rgba(201,168,76,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <UsersIcon size={28} color="#c9a84c" strokeWidth={1.5} />
          </div>
          <p style={{ color: '#8e8a98', fontSize: 15, fontWeight: 500, margin: 0 }}>No members yet.</p>
          <p style={{ color: '#4a4658', fontSize: 13, margin: 0 }}>Members appear here once they sign up.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 18 }}>
          {members.map((member, i) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <TiltCard>
                <div style={{ padding: '22px 22px' }}>
                  {/* Avatar + Info */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
                    <div style={{
                      width: 48, height: 48, borderRadius: 16, flexShrink: 0,
                      background: `linear-gradient(135deg, hsl(${hue(member.name)},60%,50%), hsl(${(hue(member.name) + 120) % 360},60%,40%))`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 20, fontWeight: 700, color: '#fff',
                      boxShadow: `0 4px 16px hsla(${hue(member.name)},60%,50%,0.3)`,
                      border: '2px solid rgba(255,255,255,0.1)',
                    }}>
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: 15, fontWeight: 600, color: '#f0ece4', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {member.name}
                      </p>
                      <p style={{ fontSize: 12, color: '#8e8a98', margin: '3px 0 5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {member.email}
                      </p>
                      <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: 4,
                        padding: '2px 9px', borderRadius: 100,
                        background: member.role === 'admin' ? 'rgba(201,168,76,0.12)' : 'rgba(139,92,246,0.12)',
                        border: `1px solid ${member.role === 'admin' ? 'rgba(201,168,76,0.25)' : 'rgba(139,92,246,0.25)'}`,
                      }}>
                        <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: member.role === 'admin' ? '#c9a84c' : '#8b5cf6' }}>
                          {member.role}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
                    {[
                      { label: 'Tasks', value: memberTaskCount(member.id), color: '#60a5fa' },
                      { label: 'Projects', value: memberProjectCount(member.id), color: '#8b5cf6' },
                    ].map((s) => (
                      <div key={s.label} style={{ padding: '10px 14px', borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <p style={{ fontSize: 9, color: '#4a4658', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', margin: 0 }}>{s.label}</p>
                        <p style={{ fontSize: 22, fontWeight: 700, color: s.color, fontFamily: "'Cormorant Garamond', serif", margin: '4px 0 0' }}>{s.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Admin action buttons */}
                  {isAdmin && (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        id={`assign-task-${member.id}`}
                        onClick={() => openAssign(member, 'task')}
                        style={{
                          flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                          padding: '9px 12px', borderRadius: 11, cursor: 'pointer',
                          background: 'rgba(96,165,250,0.08)', border: '1px solid rgba(96,165,250,0.2)',
                          color: '#60a5fa', fontSize: 12, fontWeight: 600, fontFamily: 'Inter, sans-serif',
                          transition: 'all 0.2s',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(96,165,250,0.15)'; e.currentTarget.style.boxShadow = '0 0 14px rgba(96,165,250,0.12)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(96,165,250,0.08)'; e.currentTarget.style.boxShadow = 'none'; }}
                      >
                        <CheckSquare size={13} />
                        Assign Task
                      </button>
                      <button
                        id={`assign-project-${member.id}`}
                        onClick={() => openAssign(member, 'project')}
                        style={{
                          flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                          padding: '9px 12px', borderRadius: 11, cursor: 'pointer',
                          background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)',
                          color: '#8b5cf6', fontSize: 12, fontWeight: 600, fontFamily: 'Inter, sans-serif',
                          transition: 'all 0.2s',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(139,92,246,0.15)'; e.currentTarget.style.boxShadow = '0 0 14px rgba(139,92,246,0.12)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(139,92,246,0.08)'; e.currentTarget.style.boxShadow = 'none'; }}
                      >
                        <Briefcase size={13} />
                        Assign Project
                      </button>
                    </div>
                  )}
                </div>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {selectedMember && assignMode && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}
              onClick={closeModal}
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
                onClick={closeModal}
                style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#8e8a98' }}
              >
                <X size={14} />
              </button>

              {/* Modal header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <div style={{
                  width: 42, height: 42, borderRadius: 14, flexShrink: 0,
                  background: `linear-gradient(135deg, hsl(${hue(selectedMember.name)},60%,50%), hsl(${(hue(selectedMember.name) + 120) % 360},60%,40%))`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 18, fontWeight: 700, color: '#fff',
                }}>
                  {selectedMember.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 700, color: '#f0ece4', margin: 0 }}>
                    {assignMode === 'task' ? 'Assign Task' : 'Assign Project'}
                  </h2>
                  <p style={{ color: '#8e8a98', fontSize: 12, margin: '2px 0 0' }}>to {selectedMember.name}</p>
                </div>
              </div>

              {/* Assign Task Form */}
              {assignMode === 'task' && (
                <form onSubmit={handleAssignTask} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <label className="label">Task Title</label>
                    <input id="assign-task-title" type="text" required value={newTask.title}
                      onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                      style={inputStyle} placeholder="e.g. Design homepage mockup"
                      onFocus={focusInput} onBlur={blurInput}
                    />
                  </div>
                  <div>
                    <label className="label">Description</label>
                    <textarea value={newTask.description}
                      onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                      style={{ ...inputStyle, minHeight: 72, resize: 'none' }} placeholder="Optional details..."
                      onFocus={focusInput} onBlur={blurInput}
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label className="label">Project</label>
                      <select required value={newTask.project}
                        onChange={(e) => setNewTask({ ...newTask, project: e.target.value })}
                        style={{ ...inputStyle, appearance: 'none', WebkitAppearance: 'none', cursor: 'pointer' }}
                        onFocus={focusInput} onBlur={blurInput}
                      >
                        {projects.length === 0 && <option value="" disabled>No projects</option>}
                        {projects.map((p) => <option key={p._id} value={p._id} style={{ background: '#0a0816' }}>{p.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label">Priority</label>
                      <select value={newTask.priority}
                        onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                        style={{ ...inputStyle, appearance: 'none', WebkitAppearance: 'none', cursor: 'pointer' }}
                        onFocus={focusInput} onBlur={blurInput}
                      >
                        {['Low', 'Medium', 'High', 'Urgent'].map(p => <option key={p} style={{ background: '#0a0816' }}>{p}</option>)}
                      </select>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                    <button type="button" onClick={closeModal} className="btn-ghost" style={{ flex: 1, padding: '13px', fontSize: 14 }}>Cancel</button>
                    <button type="submit" className="btn-gold" style={{ flex: 1, padding: '13px', fontSize: 14 }}>Assign</button>
                  </div>
                </form>
              )}

              {/* Assign Project Form */}
              {assignMode === 'project' && (
                <form onSubmit={handleAssignProject} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <label className="label">Select Project</label>
                    {projects.length === 0 ? (
                      <p style={{ color: '#4a4658', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>No projects available. Create one first.</p>
                    ) : (
                      <div className="custom-scrollbar" style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 220, overflowY: 'auto', paddingRight: 4 }}>
                        {projects.map((p) => {
                          const isAlreadyMember = p.members.includes(selectedMember.id);
                          const isSelected = selectedProjectId === p._id;
                          return (
                            <label key={p._id} style={{
                              display: 'flex', alignItems: 'center', gap: 12,
                              padding: '12px 14px', borderRadius: 12, cursor: 'pointer',
                              background: isSelected ? 'rgba(201,168,76,0.08)' : 'rgba(255,255,255,0.02)',
                              border: `1px solid ${isSelected ? 'rgba(201,168,76,0.3)' : 'rgba(255,255,255,0.06)'}`,
                              transition: 'all 0.2s',
                            }}>
                              <input type="radio" name="project" value={p._id}
                                checked={isSelected} onChange={() => setSelectedProjectId(p._id)}
                                style={{ accentColor: '#c9a84c' }}
                              />
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{ fontSize: 13, fontWeight: 600, color: '#f0ece4', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</p>
                                <p style={{ fontSize: 11, color: '#4a4658', margin: '2px 0 0' }}>{p.members.length} member{p.members.length !== 1 ? 's' : ''}</p>
                              </div>
                              {isAlreadyMember && (
                                <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#10b981', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 100, padding: '2px 8px' }}>
                                  Joined
                                </span>
                              )}
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                    <button type="button" onClick={closeModal} className="btn-ghost" style={{ flex: 1, padding: '13px', fontSize: 14 }}>Cancel</button>
                    {projects.length > 0 && <button type="submit" style={{ flex: 1, padding: '13px', borderRadius: 100, background: 'linear-gradient(135deg, #8b5cf6, #a78bfa)', color: '#fff', border: 'none', fontSize: 14, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 16px rgba(139,92,246,0.3)', transition: 'opacity 0.2s' }}>Assign</button>}
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}


