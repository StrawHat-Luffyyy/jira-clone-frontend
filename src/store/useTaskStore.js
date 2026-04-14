import { create } from 'zustand';
import { api } from '../lib/axios';

export const useTaskStore = create((set) => ({
  tasks: [],
  isLoading: false,

  // Fetch all tasks for a specific project
  fetchTasks: async (projectId) => {
    set({ isLoading: true });
    try {
      const res = await api.get(`/tasks?projectId=${projectId}`);
      set({ tasks: res.data.data, isLoading: false });
    } catch (error) {
      console.error('Failed to fetch tasks', error);
      set({ isLoading: false });
    }
  },

  // Create a new task
  createTask: async (taskData) => {
    try {
      const res = await api.post('/tasks', taskData);
      set((state) => ({ tasks: [...state.tasks, res.data.data] }));
      return true;
    } catch (error) {
      console.error('Failed to create task', error);
      return false;
    }
  }
}));