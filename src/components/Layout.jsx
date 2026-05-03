import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore.js';
import { LayoutDashboard, FolderKanban, CheckSquare, LogOut, Users, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Projects', path: '/projects', icon: FolderKanban },
    { name: 'Tasks', path: '/tasks', icon: CheckSquare },
    ...(user?.role === 'admin' ? [{ name: 'Users', path: '/users', icon: Users }] : []),
  ];

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100%', overflow: 'hidden', position: 'relative' }}>
      
      {/* ── Sidebar ────────────────────────────────────────────── */}
      <motion.aside
        initial={{ x: -80, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{
          width: 240,
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '28px 16px',
          zIndex: 10,
          background: 'rgba(8, 6, 20, 0.75)',
          borderRight: '1px solid rgba(201,168,76,0.1)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
        }}
      >
        {/* Top: logo + nav */}
        <div>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 36, paddingLeft: 8 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 10,
              background: 'linear-gradient(135deg, #c9a84c 0%, #f0d080 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 16px rgba(201,168,76,0.35)',
              flexShrink: 0,
            }}>
              <Zap size={17} color="#07070f" strokeWidth={2.5} />
            </div>
            <div>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 700, color: '#f0ece4', lineHeight: 1 }}>
                Team
              </div>
              <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#c9a84c', marginTop: 2 }}>
                Task Manager
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === '/'}
                style={{ textDecoration: 'none' }}
              >
                {({ isActive }) => (
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: isActive ? 'rgba(201,168,76,0.1)' : 'transparent',
                    borderLeft: isActive ? '2px solid #c9a84c' : '2px solid transparent',
                    color: isActive ? '#c9a84c' : '#8e8a98',
                    fontWeight: isActive ? 600 : 400,
                    fontSize: 13,
                    transition: 'all 0.2s ease',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.color = '#f0ece4';
                      e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.color = '#8e8a98';
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                  >
                    <item.icon size={17} strokeWidth={isActive ? 2.2 : 1.8} />
                    <span>{item.name}</span>
                  </div>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom: user card + logout */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {/* User chip */}
          <div style={{
            padding: '12px 14px',
            borderRadius: 14,
            background: 'rgba(201,168,76,0.06)',
            border: '1px solid rgba(201,168,76,0.14)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 10, flexShrink: 0,
                background: `linear-gradient(135deg, hsl(${(user?.name?.charCodeAt(0) ?? 0) * 7 % 360}, 55%, 50%), hsl(${((user?.name?.charCodeAt(0) ?? 0) * 7 + 120) % 360}, 55%, 40%))`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 700, color: '#fff',
                border: '1px solid rgba(255,255,255,0.15)',
              }}>
                {user?.name?.charAt(0)?.toUpperCase() || '?'}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#f0ece4', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.name}
                </div>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.09em', textTransform: 'uppercase', color: user?.role === 'admin' ? '#c9a84c' : '#8b5cf6', marginTop: 2 }}>
                  {user?.role}
                </div>
              </div>
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 14px', borderRadius: 12,
              background: 'transparent', border: 'none',
              color: '#4a4658', fontSize: 13, fontWeight: 500,
              cursor: 'pointer', transition: 'color 0.2s, background 0.2s',
              width: '100%',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#f43f5e';
              e.currentTarget.style.background = 'rgba(244,63,94,0.07)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#4a4658';
              e.currentTarget.style.background = 'transparent';
            }}
          >
            <LogOut size={16} strokeWidth={1.8} />
            <span>Sign Out</span>
          </button>
        </div>
      </motion.aside>

      {/* ── Main content ───────────────────────────────────────── */}
      <motion.main
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}
      >
        <div
          className="custom-scrollbar"
          style={{ flex: 1, overflowY: 'auto', padding: '36px 40px' }}
        >
          <Outlet />
        </div>
      </motion.main>
    </div>
  );
}


