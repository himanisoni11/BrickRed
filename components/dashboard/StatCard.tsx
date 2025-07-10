import React, { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRightIcon } from '@heroicons/react/24/outline';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  description?: string;
  linkText?: string;
  linkHref?: string;
  primaryColor?: string;
  onClick?: () => void;
  clickable?: boolean;
  backgroundColor?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  description,
  linkText,
  linkHref,
  primaryColor,
  onClick,
  clickable = false,
  backgroundColor,
}) => {
  const cardContent = (
    <div className="flex justify-between">
      <div>
        <h3 className="text-sm font-medium text-headerColor">{title}</h3>
        <div className="mt-1">
          <p className="text-2xl font-semibold text-headerColor">{value}</p>
          {description && (
            <p className="text-xs text-textColor mt-1">{description}</p>
          )}
        </div>
      </div>
      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-50 dark:bg-gray-800/30 text-headerColor">
        {icon}
      </div>
    </div>
  );

  const linkSection = linkHref && linkText && (
    <div className="mt-4">
      <Link 
        href={linkHref} 
        className="flex items-center text-sm hover:underline font-medium"
        style={{ color: primaryColor || '#17355D' }}
      >
        {linkText}
        <ArrowRightIcon className="h-4 w-4 ml-1" />
      </Link>
    </div>
  );

  const cardStyle = backgroundColor ? { backgroundColor } : {};

  if (clickable && onClick) {
    return (
      <div 
        className="border border-borderColor rounded-lg p-5 cursor-pointer hover:shadow-md transition-shadow duration-200 hover:border-gray-300 dark:hover:border-gray-600"
        onClick={onClick}
        style={cardStyle}
      >
        {cardContent}
        {linkSection}
      </div>
    );
  }

  return (
    <div 
      className="border border-borderColor rounded-lg p-5"
      style={cardStyle}
    >
      {cardContent}
      {linkSection}
    </div>
  );
};

export default StatCard;