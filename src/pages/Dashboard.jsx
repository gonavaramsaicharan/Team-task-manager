import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import TiltCard from '../components/TiltCard.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useAuthStore } from '../store/useAuthStore.js';
import { useDataStore } from '../store/useDataStore.js';
import { CheckCircle2, Clock, AlertCircle, LayoutList } from 'lucide-react';

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] } }),
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div style={{
        background: 'rgba(8,6,20,0.92)', border: '1px solid rgba(201,168,76,0.2)',
        borderRadius: 10, padding: '10px 14px',
      }}>
        <p style={{ color: '#8e8a98', fontSize: 11, margin: 0 }}>{label}</p>
        <p style={{ color: '#c9a84c', fontSize: 18, fontWeight: 700, margin: '2px 0 0' }}>{payload[0].value}</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { user } = useAuthStore();
  const { tasks, projects } = useDataStore();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'Completed').length;
    const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
    const todo = tasks.filter((t) => t.status === 'Todo').length;
    setStats({ total, completed, inProgress, todo, tasks });
  }, [tasks]);

  if (!stats) return null;

  const chartData = [
    { name: 'To Do',       value: stats?.todo      || 0, color: '#60a5fa' },
    { name: 'In Progress', value: stats?.inProgress || 0, color: '#c9a84c' },
    { name: 'Completed',   value: stats?.completed  || 0, color: '#10b981' },
  ];

  const cards = [
    { title: 'Total Tasks',  value: stats?.total      || 0, icon: LayoutList,   color: '#60a5fa',  sub: 'Across all projects' },
    { title: 'Completed',    value: stats?.completed  || 0, icon: CheckCircle2, color: '#10b981',  sub: 'Finished tasks' },
    { title: 'In Progress',  value: stats?.inProgress || 0, icon: Clock,        color: '#c9a84c',  sub: 'Currently active' },
    { title: 'Pending',      value: stats?.todo       || 0, icon: AlertCircle,  color: '#f43f5e',  sub: 'Ready to start' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: 38, fontWeight: 700, color: '#f0ece4',
            margin: 0, lineHeight: 1.1,
          }}>
            Project Dashboard
          </h1>
          <p style={{ color: '#8e8a98', fontSize: 14, margin: '8px 0 0' }}>
            Welcome back, <span style={{ color: '#c9a84c', fontWeight: 600 }}>{user?.name}</span>. Here's what's happening today.
          </p>
        </div>
        {/* Live dot */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 100, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981', animation: 'pulse 2s infinite' }} />
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#10b981' }}>Live</span>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        {cards.map((card, i) => (
          <motion.div key={card.title} custom={i} variants={cardVariants} initial="hidden" animate="visible">
            <TiltCard>
              <div style={{ padding: '22px 24px' }}>
                {/* Icon row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: 12,
                    background: `${card.color}18`,
                    border: `1px solid ${card.color}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <card.icon size={18} color={card.color} strokeWidth={1.8} />
                  </div>
                </div>
                {/* Value */}
                <div style={{ fontSize: 36, fontWeight: 700, color: card.color, lineHeight: 1, fontFamily: "'Cormorant Garamond', serif" }}>
                  {card.value}
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#f0ece4', marginTop: 4 }}>{card.title}</div>
                <div style={{ fontSize: 11, color: '#4a4658', marginTop: 4 }}>{card.sub}</div>
              </div>
            </TiltCard>
          </motion.div>
        ))}
      </div>

      {/* Chart + Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, minHeight: 320 }}>
        
        {/* Bar chart */}
        <TiltCard>
          <div style={{ padding: '24px 28px', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#8e8a98' }}>
                Task Status Distribution
              </div>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#f0ece4', fontFamily: "'Cormorant Garamond', serif", marginTop: 4 }}>
                {stats.total} Tasks Total
              </div>
            </div>
            <div style={{ flex: 1, minHeight: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barCategoryGap="30%">
                  <XAxis dataKey="name" stroke="#4a4658" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#4a4658" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(201,168,76,0.05)' }} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={52}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.85} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </TiltCard>

        {/* Activity feed */}
        <TiltCard>
          <div style={{ padding: '24px 22px', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#8e8a98', marginBottom: 18 }}>
              Recent Activity
            </div>
            <div className="custom-scrollbar" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, paddingRight: 4 }}>
              {stats?.tasks?.slice(0, 7).map((t, i) => {
                const projectObj = projects.find((p) => p._id === t.project);
                const dotColor = t.status === 'Completed' ? '#10b981' : t.status === 'In Progress' ? '#c9a84c' : '#60a5fa';
                return (
                  <motion.div
                    key={t._id}
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    style={{
                      display: 'flex', gap: 12, alignItems: 'flex-start',
                      padding: '10px 12px', borderRadius: 10,
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid rgba(255,255,255,0.04)',
                    }}
                  >
                    <div style={{ width: 7, height: 7, borderRadius: '50%', background: dotColor, marginTop: 5, flexShrink: 0, boxShadow: `0 0 6px ${dotColor}` }} />
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: 12, color: '#f0ece4', margin: 0, lineHeight: 1.4 }}>
                        <strong style={{ color: '#c9a84c' }}>{t.assignee?.name || 'Someone'}</strong>
                        {' — '}
                        <span style={{ color: '#8e8a98' }}>{t.title}</span>
                      </p>
                      <p style={{ fontSize: 10, color: '#4a4658', margin: '4px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {projectObj?.name || 'No project'}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
              {(!stats?.tasks || stats.tasks.length === 0) && (
                <p style={{ fontSize: 13, color: '#4a4658', textAlign: 'center', marginTop: 20 }}>No activity yet.</p>
              )}
            </div>
          </div>
        </TiltCard>

      </div>

      {/* Projects overview strip */}
      {projects.length > 0 && (
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#8e8a98', marginBottom: 14 }}>
            Active Projects
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {projects.map((p, i) => (
              <motion.div
                key={p._id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.06 }}
                style={{
                  padding: '10px 16px', borderRadius: 100,
                  background: 'rgba(14,11,28,0.8)',
                  border: '1px solid rgba(201,168,76,0.15)',
                  display: 'flex', alignItems: 'center', gap: 8,
                }}
              >
                <div style={{
                  width: 22, height: 22, borderRadius: 7,
                  background: `linear-gradient(135deg, hsl(${(p.name.charCodeAt(0) * 9) % 360},55%,45%) 0%, hsl(${(p.name.charCodeAt(0) * 9 + 100) % 360},55%,35%) 100%)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 10, fontWeight: 700, color: '#fff',
                }}>
                  {p.name.charAt(0).toUpperCase()}
                </div>
                <span style={{ fontSize: 13, fontWeight: 500, color: '#f0ece4' }}>{p.name}</span>
                <span style={{ fontSize: 10, color: '#4a4658' }}>·</span>
                <span style={{ fontSize: 11, color: '#10b981', fontWeight: 600 }}>Active</span>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}


