import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      registeredUsers: [],

      login: (user, token) => {
        set({ user, token, isAuthenticated: true });
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
      },

      register: ({ name, email, password, role }) => {
        const { registeredUsers } = get();
        const alreadyExists = registeredUsers.find(
          u => u.email.toLowerCase() === email.toLowerCase()
        );
        if (alreadyExists) {
          return { success: false, error: 'An account with this email already exists.' };
        }
        const newUser = {
          id: 'user-' + Date.now(),
          name,
          email,
          role,
          password,
        };
        set({ registeredUsers: [...registeredUsers, newUser] });
        return { success: true };
      },

      signIn: (email, password) => {
        const { registeredUsers } = get();
        const found = registeredUsers.find(
          u =>
            u.email.toLowerCase() === email.toLowerCase() &&
            u.password === password
        );
        if (!found) {
          return { success: false, error: 'Invalid email or password.' };
        }
        const { password: _pw, ...user } = found;
        set({ user, token: 'local-session-token', isAuthenticated: true });
        return { success: true };
      },
    }),
    {
      name: 'nova-auth-storage',
    }
  )
);
