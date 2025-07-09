import React, { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRightIcon } from '@heroicons/react/24/outline';

interface Activity {
  id: string;
  title: string;
  date: string;
  icon: ReactNode;
  description?: string;
}

interface RecentActivityCardProps {
  title: string;
  activities: Activity[];
  linkText?: string;
  linkHref?: string;
  emptyMessage?: string;
  primaryColor?: string;
}

const RecentActivityCard: React.FC<RecentActivityCardProps> = ({
  title,
  activities,
  linkText,
  linkHref,
  emptyMessage = "No recent activities",
  primaryColor
}) => {
  return (
    <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-lg p-5">
      <div className="mb-4">
        <h3 className="text-lg font-medium text-headerColor">{title}</h3>
      </div>

      {activities.length > 0 ? (
        <div className="space-y-4">
          {activities.map(activity => (
            <div key={activity.id} className="flex items-start">
              <div className="flex-shrink-0">
                {activity.icon}
              </div>
              <div className="ml-3 flex-1">
                <div className="flex justify-between items-start">
                  <p className="text-sm font-medium text-headerColor">{activity.title}</p>
                  <p className="text-xs text-disabledTextColor">{activity.date}</p>
                </div>
                {activity.description && (
                  <p className="text-sm text-textColor mt-1">{activity.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 text-disabledTextColor">
          <p>{emptyMessage}</p>
        </div>
      )}

      {linkHref && linkText && (
        <div className="mt-4 pt-4 border-t border-borderColor">
          <Link 
            href={linkHref} 
            className="text-sm hover:underline flex items-center font-medium"
            style={{ color: primaryColor || '#17355D' }}
          >
            {linkText}
            <ArrowRightIcon className="h-4 w-4 ml-1" />
          </Link>
        </div>
      )}
    </div>
  );
};

export default RecentActivityCard;
