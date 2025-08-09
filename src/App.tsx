import React from 'react';
import { Toaster } from 'react-hot-toast';
import { AppProvider, useAppContext } from './context/AppContext';
import Navigation from './components/Navigation';
import ResumeManagement from './pages/ResumeManagement';
import JobManagement from './pages/JobManagement';
import ResumeRanking from './pages/ResumeRanking';

const AppContent: React.FC = () => {
  const { state } = useAppContext();

  const renderCurrentPage = () => {
    switch (state.currentTab) {
      case 'resumes':
        return <ResumeManagement />;
      case 'jobs':
        return <JobManagement />;
      case 'ranking':
        return <ResumeRanking />;
      default:
        return <ResumeManagement />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">RR</span>
              </div>
              <h1 className="text-xl font-bold text-gray-900">Resume Ranker</h1>
            </div>
            <div className="text-sm text-gray-500">
              Powered by Ollama AI
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <Navigation />

      {/* Main Content */}
      <main className="py-8">
        {renderCurrentPage()}
      </main>

      {/* Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 5000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;