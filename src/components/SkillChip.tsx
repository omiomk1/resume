import React from 'react';

interface SkillChipProps {
  skill: string;
  variant?: 'default' | 'matching' | 'missing' | 'additional';
  size?: 'sm' | 'md';
}

const SkillChip: React.FC<SkillChipProps> = ({ skill, variant = 'default', size = 'md' }) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'matching':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'missing':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'additional':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return 'px-2 py-1 text-xs';
      default:
        return 'px-3 py-1 text-sm';
    }
  };

  return (
    <span className={`inline-flex items-center rounded-full border font-medium ${getVariantStyles()} ${getSizeStyles()}`}>
      {skill}
    </span>
  );
};

export default SkillChip;