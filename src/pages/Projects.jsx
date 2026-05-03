import React, { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore.js';
import { useDataStore } from '../store/useDataStore.js';
import TiltCard from '../components/TiltCard.jsx';
import { FolderPlus, Users, MoreVertical, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const hue = (name) => (name.charCodeAt(0) * 9) % 360;

export default function Projects() {
  const { user } = useAuthStore();
  const { projects, addProject } = useDataStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '' });

  const handleCreateProject = (e) => {
    e.preventDefault();
    addProject({ ...newProject, members: [user?.id || ''] });
    setIsModalOpen(false);
    setNewProject({ name: '', description: '' });
  };

  const inputStyle = {
    width: '100%', boxSizing: 'border-box',
    background: 'rgba(0,0,0,0.35)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 12, padding: '13px 16px',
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
            Projects
          </h1>
          <p style={{ color: '#8e8a98', fontSize: 14, margin: '8px 0 0' }}>
            Manage your team workspaces and projects.
          </p>
        </div>
        {user?.role === 'admin' && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn-gold"
            style={{ padding: '11px 22px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <FolderPlus size={16} />
            New Project
          </button>
        )}
      </div>

      {/* Grid */}
      {projects.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 280, gap: 14 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 20,
            background: 'rgba(201,168,76,0.07)', border: '1px solid rgba(201,168,76,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <FolderPlus size={28} color="#c9a84c" strokeWidth={1.5} />
          </div>
          <p style={{ color: '#8e8a98', fontSize: 15, fontWeight: 500, margin: 0 }}>No projects yet</p>
          <p style={{ color: '#4a4658', fontSize: 13, margin: 0 }}>Create your first project to get started.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 18 }}>
          {projects.map((project, i) => (
            <motion.div
              key={project._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <TiltCard style={{ height: '100%' }}>
                <div style={{ padding: '22px 22px', display: 'flex', flexDirection: 'column', height: '100%' }}>

                  {/* Top row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 14, flexShrink: 0,
                      background: `linear-gradient(135deg, hsl(${hue(project.name)},55%,45%) 0%, hsl(${(hue(project.name) + 100) % 360},55%,35%) 100%)`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 18, fontWeight: 700, color: '#fff',
                      boxShadow: `0 4px 14px hsla(${hue(project.name)},55%,45%,0.35)`,
                    }}>
                      {project.name.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ padding: '3px 10px', borderRadius: 100, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.22)' }}>
                      <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#10b981' }}>Active</span>
                    </div>
                  </div>

                  {/* Name + desc */}
                  <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 700, color: '#f0ece4', margin: '0 0 8px' }}>
                    {project.name}
                  </h3>
                  <p style={{ fontSize: 13, color: '#8e8a98', lineHeight: 1.55, margin: '0 0 auto', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {project.description || 'No description provided.'}
                  </p>

                  {/* Footer */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 18, paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#8e8a98', fontSize: 12 }}>
                      <Users size={13} strokeWidth={1.8} />
                      <span>{project.members?.length || 1} member{project.members?.length !== 1 ? 's' : ''}</span>
                    </div>
                    {/* Member avatars */}
                    <div style={{ display: 'flex' }}>
                      {[...Array(Math.min(project.members?.length || 1, 3))].map((_, idx) => (
                        <div key={idx} style={{
                          width: 24, height: 24, borderRadius: '50%',
                          background: `linear-gradient(135deg, hsl(${(hue(project.name) + idx * 60) % 360},60%,50%) 0%, hsl(${(hue(project.name) + idx * 60 + 80) % 360},60%,40%) 100%)`,
                          border: '2px solid rgba(8,6,20,0.8)',
                          marginLeft: idx === 0 ? 0 : -6,
                          fontSize: 9, fontWeight: 700, color: '#fff',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }} />
                      ))}
                    </div>
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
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
                style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#8e8a98', transition: 'color 0.2s' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#f0ece4'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#8e8a98'}
              >
                <X size={14} />
              </button>

              <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 700, color: '#f0ece4', margin: '0 0 6px' }}>
                Create Project
              </h2>
              <p style={{ color: '#8e8a98', fontSize: 13, margin: '0 0 24px' }}>Add a new workspace for your team.</p>

              <form onSubmit={handleCreateProject} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label className="label">Project Name</label>
                  <input
                    type="text" required
                    value={newProject.name}
                    onChange={e => setNewProject({ ...newProject, name: e.target.value })}
                    style={inputStyle} placeholder="e.g. Marketing Campaign"
                    onFocus={focusInput} onBlur={blurInput}
                  />
                </div>
                <div>
                  <label className="label">Description</label>
                  <textarea
                    value={newProject.description}
                    onChange={e => setNewProject({ ...newProject, description: e.target.value })}
                    style={{ ...inputStyle, minHeight: 90, resize: 'none' }}
                    placeholder="Brief description..."
                    onFocus={focusInput} onBlur={blurInput}
                  />
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="btn-ghost"
                    style={{ flex: 1, padding: '13px 20px', fontSize: 14 }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-gold"
                    style={{ flex: 1, padding: '13px 20px', fontSize: 14 }}
                  >
                    Create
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


