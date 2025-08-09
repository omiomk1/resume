import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Resume, JobDescription, RankingResult } from '../types';

interface AppState {
  resumes: Resume[];
  jobDescriptions: JobDescription[];
  rankings: RankingResult[];
  isLoading: boolean;
  error: string | null;
  currentTab: 'resumes' | 'jobs' | 'ranking';
}

type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_TAB'; payload: 'resumes' | 'jobs' | 'ranking' }
  | { type: 'ADD_RESUME'; payload: Resume }
  | { type: 'DELETE_RESUME'; payload: string }
  | { type: 'ADD_JOB_DESCRIPTION'; payload: JobDescription }
  | { type: 'DELETE_JOB_DESCRIPTION'; payload: string }
  | { type: 'SET_RANKINGS'; payload: RankingResult[] }
  | { type: 'CLEAR_RANKINGS' };

const initialState: AppState = {
  resumes: JSON.parse(localStorage.getItem('resumes') || '[]'),
  jobDescriptions: JSON.parse(localStorage.getItem('jobDescriptions') || '[]'),
  rankings: [],
  isLoading: false,
  error: null,
  currentTab: 'resumes'
};

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_TAB':
      return { ...state, currentTab: action.payload };
    case 'ADD_RESUME':
      const updatedResumes = [...state.resumes, action.payload];
      localStorage.setItem('resumes', JSON.stringify(updatedResumes));
      return { ...state, resumes: updatedResumes };
    case 'DELETE_RESUME':
      const filteredResumes = state.resumes.filter(r => r.id !== action.payload);
      localStorage.setItem('resumes', JSON.stringify(filteredResumes));
      return { ...state, resumes: filteredResumes };
    case 'ADD_JOB_DESCRIPTION':
      const updatedJobs = [...state.jobDescriptions, action.payload];
      localStorage.setItem('jobDescriptions', JSON.stringify(updatedJobs));
      return { ...state, jobDescriptions: updatedJobs };
    case 'DELETE_JOB_DESCRIPTION':
      const filteredJobs = state.jobDescriptions.filter(j => j.id !== action.payload);
      localStorage.setItem('jobDescriptions', JSON.stringify(filteredJobs));
      return { ...state, jobDescriptions: filteredJobs };
    case 'SET_RANKINGS':
      return { ...state, rankings: action.payload };
    case 'CLEAR_RANKINGS':
      return { ...state, rankings: [] };
    default:
      return state;
  }
};

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};