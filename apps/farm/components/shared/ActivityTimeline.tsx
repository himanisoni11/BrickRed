import React from 'react';
import { format, formatDistanceToNow, differenceInHours } from 'date-fns';
import { ClockIcon, UserIcon, ChatBubbleLeftIcon } from '@heroicons/react/24/outline';

interface Comment {
  text: string;
  timestamp: string;
  user: string;
  statusFrom?: string;
  statusTo: string;
}

interface Status {
  id: string;
  name: string;
  code: string;
  color?: string;
  icon?: string;
  isDefault?: boolean;
}

interface ActivityTimelineProps {
  comments: Comment[];
  statuses: Status[];
}

const ActivityTimeline: React.FC<ActivityTimelineProps> = ({ comments, statuses }) => {
  // Helper to get smart time display
  const getSmartTime = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    
    if (differenceInHours(now, date) >= 24) {
      return format(date, 'MMM d, yyyy h:mm a');
    } else {
      return formatDistanceToNow(date, { addSuffix: true });
    }
  };

  // Find default status from the statuses array
  const defaultStatus = statuses.find(s => s.isDefault === true);
  const defaultStatusName = defaultStatus?.name || 'Initial';

  // Helper to get status name by ID - updated to use default status
  const getStatusName = (statusId?: string): string => {
    if (!statusId) return defaultStatusName;
    const status = statuses.find(s => s.id === statusId);
    return status?.name || defaultStatusName;
  };

  // Helper to get status color by ID
  const getStatusColor = (statusId?: string): string => {
    if (!statusId) return '#6B7280'; // gray-500
    const status = statuses.find(s => s.id === statusId);
    return status?.color || '#6B7280';
  };

  if (!comments || comments.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        <ChatBubbleLeftIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
        <p className="text-base">No activity yet</p>
      </div>
    );
  }

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {comments.map((comment, index) => {
          const isLast = index === comments.length - 1;
          const fromStatusName = getStatusName(comment.statusFrom);
          const toStatusName = getStatusName(comment.statusTo);
          const toStatusColor = getStatusColor(comment.statusTo);

          return (
            <li key={index}>
              <div className="relative pb-8">
                {!isLast && (
                  <span
                    className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-gray-200 dark:bg-gray-700"
                    aria-hidden="true"
                  />
                )}
                <div className="relative flex space-x-3">
                  {/* Timeline Node */}
                  <div>
                    <span
                      className="h-8 w-8 rounded-full flex items-center justify-center ring-4 ring-white dark:ring-gray-800"
                      style={{ backgroundColor: toStatusColor }}
                    >
                      <ClockIcon className="h-4 w-4 text-white flex-shrink-0" aria-hidden="true" />
                    </span>
                  </div>
                  
                  {/* Content - Removed border and using dividers instead */}
                  <div className="flex min-w-0 flex-1 justify-between space-x-4">
                    <div className="min-w-0 flex-1">
                      {/* Status Change Badge */}
                      <div className="mb-3">
                        <span
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
                          style={{
                            backgroundColor: `${toStatusColor}15`,
                            color: toStatusColor,
                          }}
                        >
                          {fromStatusName} → {toStatusName}
                        </span>
                      </div>
                      
                      {/* Comment Text */}
                      <p className="text-lg text-gray-900 dark:text-white font-medium whitespace-pre-wrap">
                        {comment.text}
                      </p>
                      
                      {/* Bottom divider - more subtle than border */}
                      {!isLast && (
                        <div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-800"></div>
                      )}
                    </div>
                    
                    {/* User & Time Info */}
                    <div className="whitespace-nowrap text-right text-base text-gray-500 dark:text-gray-400">
                      <div className="flex items-center justify-end space-x-1">
                        <UserIcon className="h-4 w-4" />
                        <span className="font-medium">{comment.user}</span>
                      </div>
                      <time
                        dateTime={comment.timestamp}
                        title={format(new Date(comment.timestamp), 'MMM d, yyyy h:mm a')}
                        className="text-sm"
                      >
                        {getSmartTime(comment.timestamp)}
                      </time>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default ActivityTimeline;
