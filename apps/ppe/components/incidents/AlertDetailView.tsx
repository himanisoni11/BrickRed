import React, { useState, useEffect } from 'react';
import { format, formatDistanceToNow, differenceInHours } from 'date-fns';
import { Alert } from '@saas-monorepo/core';
import { ExclamationTriangleIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { ClockIcon, MapPinIcon, UserIcon, ViewfinderCircleIcon } from '@heroicons/react/24/solid';
import { IoIosArrowBack } from 'react-icons/io';
import ActivityTimeline from '../shared/ActivityTimeline';
import ButtonFromTheme from '../shared/ButtonFromTheme';
import { Loading } from '../shared';
import { toast } from '@/lib/toast';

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
  const [statuses, setStatuses] = useState<any[]>([]);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    const fetchAlertDetails = async () => {
      setIsLoading(true);
      try {
        // Fetch alert details
        const alertResponse = await fetch(`/api/teams/${teamSlug}/alerts/${alertId}`);
        if (!alertResponse.ok) {
          throw new Error('Failed to fetch alert details');
        }
        const alertData = await alertResponse.json();
        setAlert(alertData.alert);

        // Fetch team compliance statuses
        const statusResponse = await fetch(`/api/teams/${teamSlug}/compliance-statuses`);
        if (statusResponse.ok) {
          const statusData = await statusResponse.json();
          setStatuses(statusData.statuses || []);
        }
      } catch (err) {
        setError(err instanceof Error ? err : new Error('An unknown error occurred'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchAlertDetails();
  }, [alertId, teamSlug]);

  const formatSeverity = (severity: string): string => {
    if (severity === 'NOT_SET') return 'Not Set';
    return severity;
  };

  const getSeverityBadgeClass = (severity: string): string => {
    switch (severity) {
      case 'LOW':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-700';
      case 'MEDIUM':
        return 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-700';
      case 'HIGH':
        return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-700';
      case 'CRITICAL':
        return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-700';
      default:
        return 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700';
    }
  };

  const getStatusBadgeStyle = (status?: { color?: string }) => ({
    backgroundColor: status?.color ? `${status.color}15` : '#F9FAFB',
    color: status?.color || '#6B7280',
    borderColor: status?.color ? `${status.color}30` : '#E5E7EB',
  });

  const getSmartTime = (timestamp: string | Date): string => {
    const date = new Date(timestamp);
    const now = new Date();
    if (differenceInHours(now, date) >= 24) {
      return format(date, 'MMM d, yyyy h:mm a');
    } else {
      return formatDistanceToNow(date, { addSuffix: true });
    }
  };

  // Helper function to determine if URL is a video
  const isVideoUrl = (url: string): boolean => {
    const videoExtensions = ['.mp4', '.avi', '.mov', '.wmv', '.flv', '.webm', '.mkv', '.m4v'];
    return videoExtensions.some(ext => url.toLowerCase().includes(ext));
  };

  // Get the next status in workflow
  const getNextStatus = () => {
    if (!statuses.length || !alert?.status) return null;
    
    const sortedStatuses = [...statuses].sort((a, b) => (a.order || 0) - (b.order || 0));
    const currentIndex = sortedStatuses.findIndex(s => s.id === alert.status?.id);
    
    if (currentIndex === -1 || currentIndex === sortedStatuses.length - 1) {
      return null;
    }
    
    return sortedStatuses[currentIndex + 1];
  };

  // Handle status advancement
  const handleAdvanceStatus = async () => {
    const nextStatus = getNextStatus();
    if (!nextStatus || !alert) return;

    setIsUpdatingStatus(true);
    try {
      const response = await fetch(
        `/api/teams/${teamSlug}/alerts/${alertId}/update-status`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            statusId: nextStatus.id,
            comment: `Status advanced to ${nextStatus.name}`,
            severity: alert.severity !== 'NOT_SET' ? alert.severity : 'LOW'
          })
        }
      );

      if (!response.ok) throw new Error('Failed to update status');

      // Refresh alert data
      const alertResponse = await fetch(`/api/teams/${teamSlug}/alerts/${alertId}`);
      if (alertResponse.ok) {
        const alertData = await alertResponse.json();
        setAlert(alertData.alert);
      }

      toast.success(`Status updated to ${nextStatus.name}`);
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Handle resolution
  const handleResolve = async () => {
    if (!alert) return;

    setIsUpdatingStatus(true);
    try {
      const response = await fetch(
        `/api/teams/${teamSlug}/alerts/${alertId}/resolve`,
        { method: 'POST' }
      );

      if (!response.ok) throw new Error('Failed to resolve alert');

      toast.success('Alert resolved successfully');
      onBackClick(); // Go back to list after resolution
    } catch (error) {
      console.error('Error resolving alert:', error);
      toast.error('Failed to resolve alert');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  if (isLoading) {
    return <Loading />;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="text-center py-8">
            <ExclamationTriangleIcon className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Failed to Load Alert
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              {error.message}
            </p>
            <ButtonFromTheme onClick={onBackClick}>
              Back to Alerts
            </ButtonFromTheme>
          </div>
        </div>
      </div>
    );
  }

  if (!alert) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div className="text-center py-8">
            <ExclamationTriangleIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Alert Not Found
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              The requested alert could not be found.
            </p>
            <ButtonFromTheme onClick={onBackClick}>
              Back to Alerts
            </ButtonFromTheme>
          </div>
        </div>
      </div>
    );
  }

  const nextStatus = getNextStatus();

  return (
    <div className="min-h-screen w-full">
      {/* Header */}
      <div className="w-full">
        <div className="w-full px-6 lg:px-6">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBackClick}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                aria-label="Back to alerts"
              >
                <IoIosArrowBack className="h-8 w-8" />
              </button>
              <div>
                <h1 className="text-3xl font-semibold text-gray-900 dark:text-white">
                  Alert Details
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Worker {alert.workerId} • {alert.location} • {alert.zone}
                </p>
              </div>
            </div>
            
            {/* Action Buttons - Use same logic as AlertListTile */}
            <div className="flex items-center space-x-3">
              {nextStatus ? (
                <ButtonFromTheme
                  onClick={handleAdvanceStatus}
                  loading={isUpdatingStatus}
                  className="gap-2"
                  outline={true}
                  icon={<CheckCircleIcon className="h-5 w-5" />}
                >
                  Acknowledge
                </ButtonFromTheme>
              ) : (
                <ButtonFromTheme
                  onClick={handleResolve}
                  loading={isUpdatingStatus}
                  className="gap-2"
                  outline={true}
                  icon={<CheckCircleIcon className="h-5 w-5" />}
                >
                  Complete
                </ButtonFromTheme>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full px-6 lg:px-8 py-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full w-full">
            {/* Left Column - Alert Information */}
            <div className="space-y-6 w-full">
              {/* Status and Severity Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                {/* Status Card */}
                <div className="rounded-lg p-6">
                  <div>
                    <p className="text-base font-medium text-gray-500 dark:text-gray-400">
                      Current Status
                    </p>
                    <p className="text-xl font-medium text-gray-900 dark:text-white mt-1">
                      {alert.status?.name || 'Pending'}
                    </p>
                  </div>
                </div>

                {/* Severity Card */}
                <div className="rounded-lg p-6">
                  <div>
                    <p className="text-base font-medium text-gray-500 dark:text-gray-400">
                      Severity Level
                    </p>
                    <p className="text-xl font-medium text-gray-900 dark:text-white mt-1">
                      {formatSeverity(alert.severity)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-gray-200 dark:border-gray-600"></div>

              {/* Violations Card */}
              <div className="rounded-lg">
                <div className="p-6 pb-4">
                  <div className="flex items-center space-x-2">
                    <h3 className="text-2xl font-medium text-gray-900 dark:text-white">Safety Violations</h3>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                      {alert.violations.length} {alert.violations.length === 1 ? 'violation' : 'violations'}
                    </span>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <ul className="space-y-3">
                    {alert.violations.map((violation, idx) => (
                      <li key={idx} className="flex items-center space-x-3">
                        <div className="flex-shrink-0 w-3 h-3 bg-red-400 rounded-full"></div>
                        <span className="text-lg text-gray-900 dark:text-white font-medium">
                          Missing {violation}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-gray-200 dark:border-gray-600"></div>

              {/* Location Details Card */}
              <div className="rounded-lg">
                <div className="p-6 pb-4">
                  <h3 className="text-2xl font-medium text-gray-900 dark:text-white">Location Details</h3>
                </div>
                <div className="px-6 pb-6">
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      <div className="flex items-start space-x-3">
                        <MapPinIcon className="h-6 w-6 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-base font-medium text-gray-500 dark:text-gray-400">
                            Facility
                          </p>
                          <p className="text-lg font-medium text-gray-900 dark:text-white">
                            {alert.location}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3">
                        <ViewfinderCircleIcon className="h-6 w-6 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-base font-medium text-gray-500 dark:text-gray-400">
                            Zone
                          </p>
                          <p className="text-lg font-medium text-gray-900 dark:text-white">
                            {alert.zone}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3">
                        <UserIcon className="h-6 w-6 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-base font-medium text-gray-500 dark:text-gray-400">
                            Worker ID
                          </p>
                          <p className="text-lg font-medium text-gray-900 dark:text-white">
                            {alert.workerId}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Internal divider for timestamp */}
                    <div className="border-t border-gray-100 dark:border-gray-700 pt-6">
                      <div className="flex items-center space-x-3">
                        <ClockIcon className="h-6 w-6 text-gray-400" />
                        <div>
                          <p className="text-base font-medium text-gray-500 dark:text-gray-400">
                            Detection Time
                          </p>
                          <p className="text-lg font-medium text-gray-900 dark:text-white">
                            {format(new Date(alert.timestamp), 'MMM d, yyyy h:mm a')}
                          </p>
                          <p className="text-base text-gray-500 dark:text-gray-400">
                            {getSmartTime(alert.timestamp)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Activity Timeline */}
              {alert.comments && alert.comments.length > 0 && (
                <>
                  {/* Divider */}
                  <div className="border-t border-gray-200 dark:border-gray-600"></div>
                  
                  <div className="rounded-lg">
                    <div className="p-6 pb-4">
                      <div className="flex items-center space-x-2">
                        <h3 className="text-2xl font-medium text-gray-900 dark:text-white">Activity Timeline</h3>
                      </div>
                      <p className="text-base text-gray-500 dark:text-gray-400 mt-1">
                        Status changes and comments for this alert
                      </p>
                    </div>
                    <div className="px-6 pb-6">
                      <ActivityTimeline 
                        comments={alert.comments} 
                        statuses={statuses}
                      />
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Right Column - Image Evidence with Divider */}
            {alert.imageUrl && (
              <div className="lg:col-span-1 w-full relative">
                {/* Divider - only visible on large screens */}
                <div className="hidden lg:block absolute left-0 top-0 bottom-0 -ml-3">
                  <div className="border-l border-gray-200 dark:border-gray-600 h-full"></div>
                </div>
                
                {/* Mobile divider - only visible on small screens */}
                <div className="lg:hidden border-t border-gray-200 dark:border-gray-600 mb-6"></div>

                <div className="rounded-lg lg:pl-6">
                  <div className="p-6 pb-4">
                    <h3 className="text-2xl font-medium text-gray-900 dark:text-white">Visual Evidence</h3>
                    <p className="text-base text-gray-500 dark:text-gray-400 mt-1">
                      Image captured during violation detection
                    </p>
                  </div>
                  <div className="p-0 h-[calc(100vh-16rem)] w-full">
                    <div className="h-full w-full">
                      {isVideoUrl(alert.imageUrl) ? (
                        <video 
                          src={alert.imageUrl}
                          controls
                          loop
                          muted
                          preload="metadata"
                          className="w-full h-full object-cover rounded-b-lg"
                          controlsList="nodownload noremoteplayback"
                        >
                          Your browser does not support the video element.
                        </video>
                      ) : (
                        <img 
                          src={alert.imageUrl} 
                          alt="Safety violation evidence" 
                          className="w-full h-full object-cover rounded-b-lg"
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
