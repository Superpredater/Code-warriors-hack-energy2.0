import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useStore = create(
  persist(
    (set, get) => ({
      // Results state
      results: [],
      currentResult: null,
      
      // Model state
      modelInfo: null,
      trainingHistory: null,
      
      // UI state
      theme: 'light',
      sidebarOpen: true,
      
      // Actions
      addResult: (result) => set((state) => ({
        results: [result, ...state.results]
      })),
      
      setCurrentResult: (result) => set({ currentResult: result }),
      
      removeResult: (resultId) => set((state) => ({
        results: state.results.filter(r => r.resultId !== resultId)
      })),
      
      setModelInfo: (info) => set({ modelInfo: info }),
      
      setTrainingHistory: (history) => set({ trainingHistory: history }),
      
      toggleTheme: () => set((state) => ({
        theme: state.theme === 'light' ? 'dark' : 'light'
      })),
      
      toggleSidebar: () => set((state) => ({
        sidebarOpen: !state.sidebarOpen
      })),
      
      clearResults: () => set({ results: [], currentResult: null })
    }),
    {
      name: 'segmentation-storage',
      partialize: (state) => ({
        results: state.results.slice(0, 50), // Keep last 50 results
        theme: state.theme
      })
    }
  )
);

export default useStore;
