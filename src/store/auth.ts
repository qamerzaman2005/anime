import { create } from 'zustand';
import type { User, Notification } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  notifications: Notification[];
  unreadCount: number;
  theme: 'dark' | 'light';
  setUser: (user: User | null) => void;
  setNotifications: (notifications: Notification[]) => void;
  markAsRead: (id: string) => void;
  logout: () => void;
  setTheme: (t: 'dark' | 'light') => void;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  notifications: [],
  unreadCount: 0,
  theme: typeof window !== 'undefined' ? (localStorage.getItem('aniverse_theme') as 'dark' | 'light') || 'dark' : 'dark',
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setNotifications: (notifications) =>
    set({
      notifications,
      unreadCount: notifications.filter((n) => !n.isRead).length,
    }),
  markAsRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    })),
  logout: () => set({ user: null, isAuthenticated: false, notifications: [], unreadCount: 0 }),
  setTheme: (t) => {
    document.documentElement.classList.toggle('light', t === 'light');
    localStorage.setItem('aniverse_theme', t);
    set({ theme: t });
  },
}));