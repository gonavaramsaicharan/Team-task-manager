import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useDataStore = create(
  persist(
    (set) => ({
      projects: [],
      tasks: [],
      members: [],

      addProject: (project) => set((state) => ({
        projects: [...state.projects, { ...project, _id: Date.now().toString() }]
      })),

      addTask: (task) => set((state) => ({
        tasks: [...state.tasks, { ...task, _id: Date.now().toString() }]
      })),

      updateTask: (id, updates) => set((state) => ({
        tasks: state.tasks.map(t => t._id === id ? { ...t, ...updates } : t)
      })),

      // Deduplicate by email — keep first occurrence per email
      addMember: (member) => set((state) => {
        const exists = state.members.find(
          m => m.email.toLowerCase() === member.email.toLowerCase()
        );
        if (exists) return state;
        return { members: [...state.members, member] };
      }),

      // Remove duplicate emails from the stored list
      deduplicateMembers: () => set((state) => {
        const seen = new Set();
        const unique = state.members.filter(m => {
          const key = m.email.toLowerCase();
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
        return { members: unique };
      }),

      assignProject: (projectId, memberId) => set((state) => ({
        projects: state.projects.map(p =>
          p._id === projectId
            ? { ...p, members: Array.from(new Set([...p.members, memberId])) }
            : p
        )
      }))
    }),
    {
      name: 'nova-local-storage'
    }
  )
);
