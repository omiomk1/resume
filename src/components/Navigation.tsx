import React from 'react';
import { FileText, Briefcase, TrendingUp } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const Navigation: React.FC = () => {
  const { state, dispatch } = useAppContext();

  const tabs = [
    { id: 'resumes' as const, label: 'Resumes', icon: FileText },
    { id: 'jobs' as const, label: 'Job Descriptions', icon: Briefcase },
    { id: 'ranking' as const, label: 'Rankings', icon: TrendingUp }
  ];

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = state.currentTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => dispatch({ type: 'SET_TAB', payload: tab.id })}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  isActive
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;