import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Alert } from 'hooks/useAlerts';
import { ArrowLeftIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { ClockIcon, MapPinIcon, UserIcon, ViewfinderCircleIcon } from '@heroicons/react/24/solid';

interface AlertDetailViewProps {
  alertId: string;
  teamSlug: string;
  onBackClick: () => void;
}

export const AlertDetailView: React.FC<AlertDetailViewProps> = ({
  alertId,
  teamSlug,
  onBackClick,
}) => {
  const [alert, setAlert] = useState<Alert | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchAlertDetails = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/teams/${teamSlug}/alerts/${alertId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch alert details');
        }
        const data = await response.json();
        setAlert(data.alert);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('An unknown error occurred'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchAlertDetails();
  }, [alertId, teamSlug]);

  // Helper to format severity for display
  const formatSeverity = (severity: string): string => {
    if (severity === 'NOT_SET') return 'Not Set';
    return severity;
  };

  // Helper to get severity badge class
  const getSeverityBadgeClass = (severity: string): string => {
    switch(severity) {
      case 'LOW':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100';
      case 'MEDIUM':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-800 dark:text-orange-100';
      case 'HIGH':
        return 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100';
      case 'CRITICAL':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-800 dark:text-purple-100';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500 dark:text-gray-400">Loading alert details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-500">Error: {error?.message || 'Failed to load alert details'}</p>
        <button
          onClick={onBackClick}
          className="mt-4 inline-flex items-center px-4 py-2 border border-gray-300 bg-white dark:bg-gray-800 dark:border-gray-700 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          <ArrowLeftIcon className="-ml-1 mr-2 h-5 w-5" />
          Back to Incidents
        </button>
      </div>
    );
  }

  if (!alert) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500 dark:text-gray-400">Alert not found</p>
        <button
          onClick={onBackClick}
          className="mt-4 inline-flex items-center px-4 py-2 border border-gray-300 bg-white dark:bg-gray-800 dark:border-gray-700 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          <ArrowLeftIcon className="-ml-1 mr-2 h-5 w-5" />
          Back to Incidents
        </button>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Back button */}
      <button
        onClick={onBackClick}
        className="mb-6 inline-flex items-center px-3 py-1.5 border border-gray-300 bg-white dark:bg-gray-800 dark:border-gray-700 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
      >
        <ArrowLeftIcon className="-ml-1 mr-2 h-5 w-5" />
        Back to Incidents
      </button>
      
      {/* Alert Header */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Alert Details
          </h1>
          <div className="flex items-center space-x-2">
            {/* Status Badge */}
            {alert.status && (
              <span 
                className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium"
                style={{ 
                  backgroundColor: `${alert.status.color}22` || '#F3F4F6', 
                  color: alert.status.color || '#374151',
                }}
              >
                {alert.status.name}
              </span>
            )}
            
            {/* Severity Badge */}
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getSeverityBadgeClass(alert.severity)}`}>
              {formatSeverity(alert.severity)}
            </span>
          </div>
        </div>
        
        {/* Timestamp */}
        <div className="flex items-center text-gray-500 dark:text-gray-400 text-sm">
          <ClockIcon className="h-4 w-4 mr-1" />
          <span>
            {format(new Date(alert.timestamp), 'MMMM d, yyyy h:mm:ss a')}
          </span>
        </div>
      </div>

      {/* Alert Content */}
      <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6 bg-gray-50 dark:bg-gray-700">
          <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white">Violation Information</h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500 dark:text-gray-400">Details about the safety violation.</p>
        </div>
        
        <div className="border-t border-gray-200 dark:border-gray-700">
          <dl>
            <div className="bg-white dark:bg-gray-800 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Violations</dt>
              <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2">
                <ul className="list-disc list-inside">
                  {alert.violations.map((violation, index) => (
                    <li key={index} className="flex items-start">
                      <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500 mr-2 flex-shrink-0 mt-0.5" />
                      <span>{violation}</span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            
            <div className="bg-gray-50 dark:bg-gray-700 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Location</dt>
              <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2">
                <div className="flex items-center">
                  <MapPinIcon className="h-5 w-5 text-gray-400 mr-2" />
                  {alert.location}
                </div>
              </dd>
            </div>
            
            <div className="bg-white dark:bg-gray-800 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Zone</dt>
              <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2">
                <div className="flex items-center">
                  <ViewfinderCircleIcon className="h-5 w-5 text-gray-400 mr-2" />
                  {alert.zone}
                </div>
              </dd>
            </div>
            
            <div className="bg-gray-50 dark:bg-gray-700 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Worker ID</dt>
              <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2">
                <div className="flex items-center">
                  <UserIcon className="h-5 w-5 text-gray-400 mr-2" />
                  {alert.workerId}
                </div>
              </dd>
            </div>

            {/* Image Evidence - if present */}
            {(alert as any).imageUrl && (
              <div className="bg-white dark:bg-gray-800 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Image Evidence</dt>
                <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2">
                  <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden w-full max-w-md">
                    <img 
                      src={(alert as any).imageUrl} 
                      alt="Violation evidence" 
                      className="w-full h-auto"
                    />
                  </div>
                </dd>
              </div>
            )}

            {/* Comment History Section */}
            {alert.comments && alert.comments.length > 0 && (
              <div className="bg-gray-50 dark:bg-gray-700 px-4 py-5 sm:px-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white">Comment History</h3>
                <div className="mt-4 space-y-4">
                  {alert.comments.map((comment, index) => (
                    <div key={index} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm">
                      <div className="flex justify-between items-baseline text-sm">
                        <span className="font-medium text-gray-700 dark:text-gray-300">
                          {format(new Date(comment.timestamp), 'MMM d, yyyy h:mm a')}
                        </span>
                        <span className="text-gray-500 dark:text-gray-400">
                          {comment.user}
                        </span>
                      </div>
                      {(comment.statusFrom || comment.statusTo) && (
                        <div className="mt-1 text-sm text-blue-600 dark:text-blue-400">
                          Status change: {comment.statusFrom || 'Initial'} → {comment.statusTo || 'Unknown'}
                        </div>
                      )}
                      <p className="mt-2 text-gray-800 dark:text-gray-200 text-sm whitespace-pre-wrap">
                        {comment.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </dl>
        </div>
      </div>
    </div>
  );
};
