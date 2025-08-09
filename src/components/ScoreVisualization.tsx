import React from 'react';

interface ScoreVisualizationProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

const ScoreVisualization: React.FC<ScoreVisualizationProps> = ({ 
  score, 
  size = 'md', 
  showLabel = true 
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-amber-600';
    return 'text-red-600';
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-red-500';
  };

  const sizeClasses = {
    sm: { container: 'w-16 h-16', text: 'text-xs', progress: 'w-20' },
    md: { container: 'w-20 h-20', text: 'text-sm', progress: 'w-24' },
    lg: { container: 'w-24 h-24', text: 'text-base', progress: 'w-32' }
  };

  const classes = sizeClasses[size];

  return (
    <div className="flex flex-col items-center space-y-2">
      {/* Circular Progress */}
      <div className={`${classes.container} relative`}>
        <svg className="transform -rotate-90 w-full h-full">
          <circle
            cx="50%"
            cy="50%"
            r="40%"
            stroke="currentColor"
            strokeWidth="6"
            fill="transparent"
            className="text-gray-200"
          />
          <circle
            cx="50%"
            cy="50%"
            r="40%"
            stroke="currentColor"
            strokeWidth="6"
            fill="transparent"
            strokeDasharray={`${(score / 100) * 251.2} 251.2`}
            strokeLinecap="round"
            className={getProgressColor(score)}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-bold ${getScoreColor(score)} ${classes.text}`}>
            {Math.round(score)}%
          </span>
        </div>
      </div>
      
      {/* Linear Progress Bar */}
      {showLabel && (
        <div className={`${classes.progress} bg-gray-200 rounded-full h-2`}>
          <div
            className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(score)}`}
            style={{ width: `${score}%` }}
          />
        </div>
      )}
    </div>
  );
};

export default ScoreVisualization;