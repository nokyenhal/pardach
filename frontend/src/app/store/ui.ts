import { create } from 'zustand';

export interface UIState {
  // Navigation
  activeTab: string;
  sidebarOpen: boolean;
  mobileMenuOpen: boolean;

  // Modals and Drawers
  modals: {
    [key: string]: boolean;
  };
  drawers: {
    [key: string]: boolean;
  };

  // Notifications
  notifications: Array<{
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    timestamp: number;
  }>;

  // Loading states
  loading: {
    [key: string]: boolean;
  };

  // Theme
  theme: 'light' | 'dark';
  direction: 'ltr' | 'rtl';
}

export interface UIActions {
  // Navigation
  setActiveTab: (tab: string) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleMobileMenu: () => void;
  setMobileMenuOpen: (open: boolean) => void;

  // Modals and Drawers
  openModal: (modalId: string) => void;
  closeModal: (modalId: string) => void;
  openDrawer: (drawerId: string) => void;
  closeDrawer: (drawerId: string) => void;

  // Notifications
  addNotification: (notification: Omit<UIState['notifications'][0], 'id' | 'timestamp'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;

  // Loading states
  setLoading: (key: string, loading: boolean) => void;

  // Theme
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  setDirection: (direction: 'ltr' | 'rtl') => void;
}

export const useUIStore = create<UIState & UIActions>()((set, get) => ({
    // State
    activeTab: 'dashboard',
    sidebarOpen: true,
    mobileMenuOpen: false,
    modals: {},
    drawers: {},
    notifications: [],
    loading: {},
    theme: 'light',
    direction: 'rtl',

    // Actions
    setActiveTab: (tab) =>
      set(() => ({ activeTab: tab })),

    toggleSidebar: () =>
      set((state) => ({ sidebarOpen: !state.sidebarOpen })),

    setSidebarOpen: (open) =>
      set(() => ({ sidebarOpen: open })),

    toggleMobileMenu: () =>
      set((state) => ({ mobileMenuOpen: !state.mobileMenuOpen })),

    setMobileMenuOpen: (open) =>
      set(() => ({ mobileMenuOpen: open })),

    openModal: (modalId) =>
      set((state) => ({
        modals: { ...state.modals, [modalId]: true },
      })),

    closeModal: (modalId) =>
      set((state) => {
        const { [modalId]: _, ...rest } = state.modals;
        return { modals: rest };
      }),

    openDrawer: (drawerId) =>
      set((state) => ({
        drawers: { ...state.drawers, [drawerId]: true },
      })),

    closeDrawer: (drawerId) =>
      set((state) => {
        const { [drawerId]: _, ...rest } = state.drawers;
        return { drawers: rest };
      }),

    addNotification: (notification) =>
      set((state) => {
        const id = Math.random().toString(36).substr(2, 9);
        return {
          notifications: [
            ...state.notifications,
            { ...notification, id, timestamp: Date.now() },
          ],
        };
      }),

    removeNotification: (id) =>
      set((state) => ({
        notifications: state.notifications.filter((n) => n.id !== id),
      })),

    clearNotifications: () =>
      set(() => ({ notifications: [] })),

    setLoading: (key, loading) =>
      set((state) => ({
        loading: { ...state.loading, [key]: loading },
      })),

    setTheme: (theme) =>
      set(() => ({ theme })),

    toggleTheme: () =>
      set((state) => ({
        theme: state.theme === 'light' ? 'dark' : 'light',
      })),

    setDirection: (direction) =>
      set(() => ({ direction })),
  })
);
