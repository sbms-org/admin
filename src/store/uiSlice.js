import { createSlice } from '@reduxjs/toolkit';

// Load dark mode preference from localStorage
const loadDarkModePreference = () => {
  try {
    const savedMode = localStorage.getItem('darkMode');
    return savedMode ? JSON.parse(savedMode) : false;
  } catch (error) {
    console.error('Error loading dark mode preference:', error);
    return false;
  }
};

const initialState = {
  sidebarOpen: true,
  darkMode: loadDarkModePreference(),
  notifications: [],
  modals: {
    confirmDelete: { open: false, data: null },
    userDetails: { open: false, userId: null },
    orderDetails: { open: false, orderId: null }
  },
  loading: {
    global: false,
    specific: {}
  }
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload;
    },
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
      // Persist to localStorage
      try {
        localStorage.setItem('darkMode', JSON.stringify(state.darkMode));
      } catch (error) {
        console.error('Error saving dark mode preference:', error);
      }
    },
    addNotification: (state, action) => {
      const notification = {
        id: Date.now(),
        read: false,
        timestamp: new Date().toISOString(),
        ...action.payload
      };
      state.notifications.unshift(notification);
    },
    openModal: (state, action) => {
      const { modalName, data } = action.payload;
      state.modals[modalName] = { open: true, ...data };
    },
    closeModal: (state, action) => {
      const modalName = action.payload;
      state.modals[modalName] = { open: false, data: null };
    },
    setGlobalLoading: (state, action) => {
      state.loading.global = action.payload;
    },
    setSpecificLoading: (state, action) => {
      const { key, value } = action.payload;
      state.loading.specific[key] = value;
    }
  }
});

export const {
  toggleSidebar,
  setSidebarOpen,
  toggleDarkMode,
  addNotification,
  openModal,
  closeModal,
  setGlobalLoading,
  setSpecificLoading
} = uiSlice.actions;

export default uiSlice.reducer;
