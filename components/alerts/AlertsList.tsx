import React, { useMemo, useState } from 'react';
import { Alert, ComplianceStatusInfo } from 'hooks/useAlerts';
import { useRouter } from 'next/router';
// Import ModalRightScreen instead of Modal
import ModalRightScreen from '../shared/ModalRightScreen';
import ButtonFromTheme from '../shared/ButtonFromTheme';
import AlertListTile from './AlertListTile';
import { format, formatDistanceToNow, differenceInHours } from 'date-fns';
import { ClockIcon, MapPinIcon, UserIcon, ViewfinderCircleIcon } from '@heroicons/react/24/solid';

interface AlertsListProps {
  alerts: Alert[];
  onResolveAlert: (alertId: string) => Promise<void>;
  onMoveToNextStatus?: (alertId: string, nextStatusId: string, comment: string, severity?: string) => Promise<boolean>;
  statuses: ComplianceStatusInfo[];
  primaryColor?: string | null;
  secondaryColor?: string | null;
}

export const AlertsList: React.FC<AlertsListProps> = ({ 
  alerts, 
  onResolveAlert,
  onMoveToNextStatus,
  statuses
}) => {
  const router = useRouter();
  const teamSlug = router.query.slug as string;
  
  // Replace separate modals with a unified status change modal
  const [isStatusChangeModalOpen, setIsStatusChangeModalOpen] = useState(false);
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [selectedStatusId, setSelectedStatusId] = useState<string | null>(null);
  const [selectedSeverity, setSelectedSeverity] = useState<string>('NOT_SET');
  const [comment, setComment] = useState<string>('');
  const [commentError, setCommentError] = useState<string>('');
  
  // Keep existing comments modal state
  const [isCommentsModalOpen, setIsCommentsModalOpen] = useState(false);
  const [selectedAlertForComments, setSelectedAlertForComments] = useState<Alert | null>(null);
  
  // Sort statuses by their order field
  const sortedStatuses = useMemo(() => {
    return [...statuses].sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [statuses]);
  
  // Find the default status
  const defaultStatus = useMemo(() => {
    return statuses.find(status => status.isDefault === true);
  }, [statuses]);
  
  /**
   * Get the next status in the workflow sequence
   * @param currentStatusId The current status ID
   * @returns The next status in the sequence or undefined if not found
   */
  const getNextStatus = (currentStatusId: string): ComplianceStatusInfo | undefined => {
    const currentStatusIndex = sortedStatuses.findIndex(status => status.id === currentStatusId);
    if (currentStatusIndex === -1 || currentStatusIndex === sortedStatuses.length - 1) {
      return undefined;
    }
    return sortedStatuses[currentStatusIndex + 1];
  };

  /**
   * Check if a status is the first status in the workflow
   */
  const isFirstStatus = (statusId: string | undefined): boolean => {
    if (!statusId || sortedStatuses.length === 0) return false;
    return statusId === sortedStatuses[0].id;
  };

  /**
   * Check if a status is the last status in the workflow
   */
  const isLastStatus = (statusId: string | undefined): boolean => {
    if (!statusId || sortedStatuses.length === 0) return false;
    return statusId === sortedStatuses[sortedStatuses.length - 1].id;
  };

  /**
   * Get the currently selected alert
   */
  const selectedAlert = useMemo(() => {
    if (!selectedAlertId) return null;
    return alerts.find(a => a.id === selectedAlertId) || null;
  }, [selectedAlertId, alerts]);

  /**
   * Check if severity needs to be set
   */
  const needsSeveritySelection = useMemo(() => {
    if (!selectedAlert) return false;
    return selectedAlert.severity === 'NOT_SET';
  }, [selectedAlert]);

  /**
   * Open the unified status change modal - simplified to work the same way for all statuses
   */
  const handleRequestStatusChange = (alertId: string, nextStatusId: string) => {
    const alert = alerts.find(a => a.id === alertId);
    if (!alert) return;
    
    setSelectedAlertId(alertId);
    
    // Default to the provided next status ID
    setSelectedStatusId(nextStatusId);
    
    // Set initial severity from alert
    setSelectedSeverity(alert.severity || 'NOT_SET');
    
    // Reset comment state
    setComment('');
    setCommentError('');
    
    // Open the modal
    setIsStatusChangeModalOpen(true);
  };

  /**
   * Handle status change submission
   */
  const handleStatusChange = async () => {
    if (!selectedAlertId || !selectedStatusId) return;
    
    // Validate comment
    if (!comment.trim()) {
      setCommentError('Comment is required when changing status.');
      return;
    }
    
    // Validate severity - don't allow NOT_SET
    if (selectedSeverity === 'NOT_SET') {
      setCommentError('Please select a severity level.');
      return;
    }
    
    if (onMoveToNextStatus) {
      const success = await onMoveToNextStatus(
        selectedAlertId, 
        selectedStatusId, 
        comment,
        selectedSeverity // Always pass severity
      );
      
      if (success) {
        setIsStatusChangeModalOpen(false);
        resetModalState();
      }
    }
  };
  
  /**
   * Reset modal state after close
   */
  const resetModalState = () => {
    setSelectedAlertId(null);
    setSelectedStatusId(null);
    setSelectedSeverity('NOT_SET');
    setComment('');
    setCommentError('');
  };
  
  /**
   * Handle showing comment history
   */
  const handleViewComments = (alert: Alert) => {
    setSelectedAlertForComments(alert);
    setIsCommentsModalOpen(true);
  };

  // Helper to get severity classes for radio buttons - updated for more compact display
  const getSeverityClasses = (severity: string, selected: boolean): string => {
    let baseClasses = "flex items-center p-1.5 rounded-md border cursor-pointer";
    
    if (selected) {
      baseClasses += " ring-2 ring-offset-1";
    }
    
    switch(severity) {
      case 'LOW':
        return `${baseClasses} border-yellow-300 bg-yellow-50 dark:bg-yellow-900/20 ${selected ? "ring-yellow-500" : ""}`;
      case 'MEDIUM':
        return `${baseClasses} border-orange-300 bg-orange-50 dark:bg-orange-900/20 ${selected ? "ring-orange-500" : ""}`;
      case 'HIGH':
        return `${baseClasses} border-red-300 bg-red-50 dark:bg-red-900/20 ${selected ? "ring-red-500" : ""}`;
      case 'CRITICAL':
        return `${baseClasses} border-purple-300 bg-purple-50 dark:bg-purple-900/20 ${selected ? "ring-purple-500" : ""}`;
      default:
        return `${baseClasses} border-gray-300 bg-gray-50 dark:bg-gray-800 ${selected ? "ring-gray-500" : ""}`;
    }
  };

  // Helper function to format alert time consistently
  const getAlertTime = (timestamp: string | Date): string => {
    return format(new Date(timestamp), 'MMM d, yyyy h:mm a');
  };
  
  // Format time with smart display: relative for recent alerts, exact for older ones
  const getSmartTime = (timestamp: string | Date): string => {
    const date = new Date(timestamp);
    const now = new Date();
    
    // If the alert is older than 24 hours, show the actual date
    if (differenceInHours(now, date) >= 24) {
      return format(date, 'MMM d, yyyy h:mm a');
    } else {
      // Otherwise show relative time
      return formatDistanceToNow(date, { addSuffix: true });
    }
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
  
  // Format severity for display
  const formatSeverity = (severity: string): string => {
    if (severity === 'NOT_SET') return 'Not Set';
    return severity;
  };
  
  // Render alert tile information - reusable function for both modals
  const renderAlertTileInfo = (alert: Alert | null) => {
    if (!alert) return null;
    
    return (
      <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-md mb-4 border border-gray-200 dark:border-gray-700">
        {/* Violations Info */}
        <div className="mb-3">
          <div className="flex items-center">
            <h3 className="font-semibold text-gray-900 dark:text-white text-base mr-1">
              Violations:
            </h3>
            <span className="text-gray-700 dark:text-gray-300">
              {alert.violations.join(', ')}
            </span>
          </div>
        </div>
        
        {/* Metadata Grid */}
        <div className="grid grid-cols-3 gap-3 mb-3">
          {/* Location */}
          <div className="flex flex-col">
            <div className="flex items-center mb-1">
              <MapPinIcon className="h-4 w-4 text-gray-500 dark:text-gray-400 mr-1" />
              <span className="font-medium text-gray-700 dark:text-gray-300 text-sm">Location</span>
            </div>
            <span className="text-gray-600 dark:text-gray-400 text-sm">{alert.location}</span>
          </div>
          
          {/* Zone */}
          <div className="flex flex-col">
            <div className="flex items-center mb-1">
              <ViewfinderCircleIcon className="h-4 w-4 text-gray-500 dark:text-gray-400 mr-1" />
              <span className="font-medium text-gray-700 dark:text-gray-300 text-sm">Zone</span>
            </div>
            <span className="text-gray-600 dark:text-gray-400 text-sm">{alert.zone}</span>
          </div>
          
          {/* Worker ID */}
          <div className="flex flex-col">
            <div className="flex items-center mb-1">
              <UserIcon className="h-4 w-4 text-gray-500 dark:text-gray-400 mr-1" />
              <span className="font-medium text-gray-700 dark:text-gray-300 text-sm">Worker ID</span>
            </div>
            <span className="text-gray-600 dark:text-gray-400 text-sm">{alert.workerId}</span>
          </div>
        </div>
        
        {/* Bottom row with timestamp and severity */}
        <div className="flex justify-between items-center mt-1 pt-2 border-t border-gray-200 dark:border-gray-700">
          {/* Timestamp */}
          <div className="flex items-center text-gray-500 dark:text-gray-400 text-sm">
            <ClockIcon className="h-4 w-4 mr-1" />
            <span>{getAlertTime(alert.timestamp)}</span>
          </div>
          
          {/* Severity Badge */}
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSeverityBadgeClass(alert.severity)}`}>
            {formatSeverity(alert.severity)}
          </span>
        </div>
      </div>
    );
  };

  return (
    <>
      <ul className="space-y-4">
        {/* Reverse the alerts array to display them in reverse order */}
        {[...alerts].reverse().map((alert) => {
          // Get the next status for this alert
          const nextStatus = getNextStatus(alert.status?.id || '');
          
          // Determine positional information
          const isFirstStatusInFlow = isFirstStatus(alert.status?.id);
          const isLastStatusInFlow = isLastStatus(alert.status?.id);
          
          return (
            <AlertListTile 
              key={alert.id}
              alert={alert}
              teamSlug={teamSlug}
              nextStatus={nextStatus}
              isFirstStatusInFlow={isFirstStatusInFlow}
              isLastStatusInFlow={isLastStatusInFlow}
              onViewComments={handleViewComments}
              onRequestStatusChange={handleRequestStatusChange}
              onResolveAlert={onResolveAlert}
            />
          );
        })}
      </ul>

      {/* Replace Modal with ModalRightScreen for Status Change */}
      <ModalRightScreen 
        isOpen={isStatusChangeModalOpen} 
        onClose={() => {
          setIsStatusChangeModalOpen(false);
          resetModalState();
        }}
        width="w-5/12"
      >
        <ModalRightScreen.Header>
          <ModalRightScreen.Title>Update Alert Status</ModalRightScreen.Title>
          <ModalRightScreen.Subtitle>
            Please select a status and provide required information.
          </ModalRightScreen.Subtitle>
        </ModalRightScreen.Header>
        
        <ModalRightScreen.Content>
          {/* Alert Tile Info */}
          {renderAlertTileInfo(selectedAlert)}
          
          <div className="space-y-4">
            {/* Divider */}
            <div className="border-t border-gray-200 dark:border-gray-700 my-4"></div>
            
            {/* Status Selection Dropdown */}
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Status
              </label>
              <select
                id="status"
                value={selectedStatusId || ''}
                onChange={(e) => setSelectedStatusId(e.target.value)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white sm:text-sm"
              >
                <option value="" disabled>Select a status</option>
                {sortedStatuses.map(status => (
                  <option key={status.id} value={status.id}>
                    {status.name}
                  </option>
                ))}
              </select>
            </div>
            
            {/* Divider */}
            <div className="border-t border-gray-200 dark:border-gray-700 my-4"></div>
            
            {/* Severity Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Severity Level <span className="text-red-500">*</span>
              </label>
              <div className="flex flex-wrap gap-2 justify-start">
                <div 
                  className={getSeverityClasses('LOW', selectedSeverity === 'LOW')}
                  onClick={() => setSelectedSeverity('LOW')}
                >
                  <input 
                    type="radio" 
                    id="severity-low" 
                    name="severity" 
                    className="h-3.5 w-3.5 text-yellow-600 border-gray-300 focus:ring-yellow-500"
                    checked={selectedSeverity === 'LOW'}
                    onChange={() => setSelectedSeverity('LOW')}
                  />
                  <label htmlFor="severity-low" className="ml-1.5 text-xs font-medium text-yellow-700 dark:text-yellow-300">
                    Low
                  </label>
                </div>
                
                <div 
                  className={getSeverityClasses('MEDIUM', selectedSeverity === 'MEDIUM')}
                  onClick={() => setSelectedSeverity('MEDIUM')}
                >
                  <input 
                    type="radio" 
                    id="severity-medium" 
                    name="severity" 
                    className="h-3.5 w-3.5 text-orange-600 border-gray-300 focus:ring-orange-500"
                    checked={selectedSeverity === 'MEDIUM'}
                    onChange={() => setSelectedSeverity('MEDIUM')}
                  />
                  <label htmlFor="severity-medium" className="ml-1.5 text-xs font-medium text-orange-700 dark:text-orange-300">
                    Medium
                  </label>
                </div>
                
                <div 
                  className={getSeverityClasses('HIGH', selectedSeverity === 'HIGH')}
                  onClick={() => setSelectedSeverity('HIGH')}
                >
                  <input 
                    type="radio" 
                    id="severity-high" 
                    name="severity" 
                    className="h-3.5 w-3.5 text-red-600 border-gray-300 focus:ring-red-500"
                    checked={selectedSeverity === 'HIGH'}
                    onChange={() => setSelectedSeverity('HIGH')}
                  />
                  <label htmlFor="severity-high" className="ml-1.5 text-xs font-medium text-red-700 dark:text-red-300">
                    High
                  </label>
                </div>
                
                <div 
                  className={getSeverityClasses('CRITICAL', selectedSeverity === 'CRITICAL')}
                  onClick={() => setSelectedSeverity('CRITICAL')}
                >
                  <input 
                    type="radio" 
                    id="severity-critical" 
                    name="severity" 
                    className="h-3.5 w-3.5 text-purple-600 border-gray-300 focus:ring-purple-500"
                    checked={selectedSeverity === 'CRITICAL'}
                    onChange={() => setSelectedSeverity('CRITICAL')}
                  />
                  <label htmlFor="severity-critical" className="ml-1.5 text-xs font-medium text-purple-700 dark:text-purple-300">
                    Critical
                  </label>
                </div>
              </div>
            </div>
            
            {/* Divider */}
            <div className="border-t border-gray-200 dark:border-gray-700 my-4"></div>
            
            {/* Comment field - always required */}
            <div>
              <label htmlFor="comment" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Comment <span className="text-red-500">*</span>
              </label>
              <textarea
                id="comment"
                rows={3}
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  if (e.target.value.trim()) setCommentError('');
                }}
                placeholder="Add your comment about this status change..."
                className={`block w-full rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white sm:text-sm
                  ${commentError ? 'border-red-500' : 'border-gray-300'}`}
              />
              {commentError && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-500">{commentError}</p>
              )}
            </div>
          </div>
        </ModalRightScreen.Content>
        
        <ModalRightScreen.Footer>
          <ButtonFromTheme
            onClick={() => {
              setIsStatusChangeModalOpen(false);
              resetModalState();
            }}
            outline={true}
          >
            Cancel
          </ButtonFromTheme>
          <ButtonFromTheme
            onClick={handleStatusChange}
          >
            Confirm
          </ButtonFromTheme>
        </ModalRightScreen.Footer>
      </ModalRightScreen>

      {/* Replace Modal with ModalRightScreen for Comments History */}
      <ModalRightScreen 
        isOpen={isCommentsModalOpen} 
        onClose={() => setIsCommentsModalOpen(false)}
        width="w-5/12"
      >
        <ModalRightScreen.Header>
          <ModalRightScreen.Title>Comment History</ModalRightScreen.Title>
          <ModalRightScreen.Subtitle>
            Comments for Worker {selectedAlertForComments?.workerId}
          </ModalRightScreen.Subtitle>
        </ModalRightScreen.Header>
        
        <ModalRightScreen.Content className="max-h-[600px]">
          {/* Alert Tile Info */}
          {renderAlertTileInfo(selectedAlertForComments)}
          
          {/* Divider */}
          <div className="border-t border-gray-200 dark:border-gray-700 my-4"></div>
          
          {selectedAlertForComments?.comments && selectedAlertForComments.comments.length > 0 ? (
            <ul className="space-y-4">
              {selectedAlertForComments.comments.map((comment, index) => {
                // Find the status names for from/to
                const fromStatus = statuses.find(s => s.id === comment.statusFrom)?.name || 'Initial';
                const toStatus = statuses.find(s => s.id === comment.statusTo)?.name || 'Unknown';
                
                return (
                  <li key={index} className="pb-4 border-b border-gray-200 dark:border-gray-700 last:border-0">
                    <div className="flex justify-between items-baseline text-sm">
                      <span className="font-medium text-gray-700 dark:text-gray-300" title={format(new Date(comment.timestamp), 'MMM d, yyyy h:mm a')}>
                        {getSmartTime(comment.timestamp)}
                      </span>
                      <span className="text-gray-500 dark:text-gray-400">
                        {comment.user}
                      </span>
                    </div>
                    <div className="mt-1 text-sm text-blue-600 dark:text-blue-400">
                      Status change: {fromStatus} → {toStatus}
                    </div>
                    <p className="mt-2 text-gray-800 dark:text-gray-200 text-sm whitespace-pre-wrap">
                      {comment.text}
                    </p>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-gray-500 dark:text-gray-400">No comment history available.</p>
          )}
        </ModalRightScreen.Content>
        
        <ModalRightScreen.Footer>
          <ButtonFromTheme
            onClick={() => setIsCommentsModalOpen(false)}
          >
            Close
          </ButtonFromTheme>
        </ModalRightScreen.Footer>
      </ModalRightScreen>
    </>
  );
};
