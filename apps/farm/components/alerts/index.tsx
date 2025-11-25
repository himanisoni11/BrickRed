import React, { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAllAlerts, useResolveAlert } from '@saas-monorepo/core';
import { useTeamStatus } from '@saas-monorepo/core';
import { useColors } from '@saas-monorepo/core';
import { AlertsList } from './AlertsList';
import { AlertsPagination } from './AlertsPagination';
import { Loading, WithLoadingAndError } from '../shared';
import Card from '@/components/shared/Card';
import { PlusIcon, ExclamationCircleIcon, CheckCircleIcon, FunnelIcon } from '@heroicons/react/24/outline';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { toast } from '@/lib/toast';
import { format } from 'date-fns';
import { useTenantAccess } from '@/utils/tenantAccess';
import AlertsFilters from './AlertsFilters';
import AlertsActiveFilters from './AlertsActiveFilters';
import AlertsStatusTabs from './AlertsStatusTabs';
import classNames from 'classnames';

// Update the interface for zones to include locationName and locationId properties
interface Zone {
  id: string;
  name: string;
  locationId?: string;
  locationName?: string;
}

// Interface for location and zone data
interface Location {
  id: string;
  name: string;
  zones: { id: string; name: string }[];
}

export const AlertsComponent: React.FC = () => {
  const { t } = useTranslation('common');
  const router = useRouter();
  const teamSlug = router.query.slug as string;
  const { primaryColor, secondaryColor } = useColors();
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(10);
  const [isAddingDefaultStatuses, setIsAddingDefaultStatuses] = useState(false);
  
  // Filter states with persistence
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [selectedZone, setSelectedZone] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('all');

  // Load persisted filters on component mount
  useEffect(() => {
    if (typeof window !== 'undefined' && teamSlug) {
      const persistedFilters = localStorage.getItem(`alerts-filters-${teamSlug}`);
      if (persistedFilters) {
        try {
          const filters = JSON.parse(persistedFilters);
          const now = Date.now();
          const filterAge = now - (filters.timestamp || 0);
          const maxAge = 24 * 60 * 60 * 1000; // 24 hours

          // Only restore if filters are less than 24 hours old
          if (filterAge < maxAge) {
            if (filters.startDate) setStartDate(new Date(filters.startDate));
            if (filters.endDate) setEndDate(new Date(filters.endDate));
            if (filters.selectedLocation) setSelectedLocation(filters.selectedLocation);
            if (filters.selectedZone) setSelectedZone(filters.selectedZone);
            if (filters.selectedStatus) setSelectedStatus(filters.selectedStatus);
            if (filters.selectedSeverity) setSelectedSeverity(filters.selectedSeverity);
            if (filters.activeTab) setActiveTab(filters.activeTab);
          } else {
            // Remove expired filters
            localStorage.removeItem(`alerts-filters-${teamSlug}`);
          }
        } catch (error) {
          console.error('Error loading persisted filters:', error);
          localStorage.removeItem(`alerts-filters-${teamSlug}`);
        }
      }
    }
  }, [teamSlug]);

  // Persist filters whenever they change
  useEffect(() => {
    if (typeof window !== 'undefined' && teamSlug) {
      const filtersToSave = {
        startDate: startDate?.toISOString() || null,
        endDate: endDate?.toISOString() || null,
        selectedLocation,
        selectedZone,
        selectedStatus,
        selectedSeverity,
        activeTab,
        timestamp: Date.now(),
      };

      // Only save if there are actual filters applied
      const hasFilters = startDate || endDate || selectedLocation || selectedZone || selectedStatus || selectedSeverity || activeTab !== 'all';
      
      if (hasFilters) {
        localStorage.setItem(`alerts-filters-${teamSlug}`, JSON.stringify(filtersToSave));
      } else {
        localStorage.removeItem(`alerts-filters-${teamSlug}`);
      }
    }
  }, [startDate, endDate, selectedLocation, selectedZone, selectedStatus, selectedSeverity, activeTab, teamSlug]);

  // Calculate offset based on current page and limit
  const offset = (currentPage - 1) * limit;

  // Use the team status hook for team status operations
  const {
    createDefaultStatuses,
    isLoading: isStatusesLoading,
    error: statusesError,
    statuses: allStatuses
  } = useTeamStatus(teamSlug);

  // Find default status from all statuses
  const defaultStatus = useMemo(() => {
    return allStatuses?.find(status => status.isDefault === true);
  }, [allStatuses]);

  // Set initial active tab to 'all' or default status id if available
  useEffect(() => {
    if (defaultStatus && activeTab === 'all') {
      setActiveTab(defaultStatus.id);
    }
  }, [defaultStatus]);

  // Fetch alerts data with the useAllAlerts hook, including filters
  const { 
    alerts, 
    stats, 
    total, 
    zones: rawZones, 
    statuses,
    severities,
    isLoading: alertsLoading, 
    error: alertsError, 
    mutate 
  } = useAllAlerts(
    teamSlug,
    {
      limit,
      offset,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      zone: selectedZone || undefined,
      status: activeTab !== 'all' ? activeTab : selectedStatus || undefined,
      severity: selectedSeverity || undefined
    }
  );
  
  // Get resolve alert function
  const resolveAlert = useResolveAlert(teamSlug);

  const isLoading = alertsLoading || isStatusesLoading || isAddingDefaultStatuses;
  const error = alertsError || statusesError;

  // Group zones by location - Fix TypeScript error by properly typing rawZones
  const locations = useMemo<Location[]>(() => {
    if (!rawZones?.length) return [];
    
    const locationMap = new Map<string, Location>();
    
    rawZones.forEach((zone: Zone) => {
      // Extract location from zone name or use metadata
      const locationName = zone.locationName || zone.name.split(' - ')[0] || 'Unknown Location';
      const locationId = zone.locationId || locationName;
      
      if (!locationMap.has(locationId)) {
        locationMap.set(locationId, {
          id: locationId,
          name: locationName,
          zones: []
        });
      }
      
      locationMap.get(locationId)?.zones.push({
        id: zone.id,
        name: zone.name.includes(' - ') ? zone.name.split(' - ')[1] : zone.name
      });
    });
    
    return Array.from(locationMap.values());
  }, [rawZones]);

  // Update selectedZone when location changes
  useEffect(() => {
    if (selectedLocation && selectedZone) {
      const location = locations.find(loc => loc.id === selectedLocation);
      if (location && !location.zones.some(zone => zone.id === selectedZone)) {
        setSelectedZone('');
      }
    } else if (!selectedLocation) {
      setSelectedZone('');
    }
  }, [selectedLocation, selectedZone, locations]);

  // Get severity color based on severity level
  const getSeverityColor = (severity: string): string => {
    switch(severity) {
      case 'LOW': return '#FBBF24'; // amber-500
      case 'MEDIUM': return '#F97316'; // orange-500
      case 'HIGH': return '#EF4444'; // red-500
      case 'CRITICAL': return '#8B5CF6'; // purple-500
      default: return '#6B7280'; // gray-500
    }
  };

  // Format date for display in the calendar component
  const formatDateForDisplay = (date: Date | null): string => {
    if (!date) return 'Select date';
    return format(date, 'MMM dd, yyyy');
  };

  // Function to add default statuses when requested by user
  const addDefaultStatuses = async () => {
    if (!teamSlug) return;
    
    try {
      setIsAddingDefaultStatuses(true);
      
      const defaultStatuses = [
        {
          name: t('status-default-pending'),
          code: 'PENDING',
          description: t('status-default-pending-desc'),
          color: '#F59E0B', // Amber
          icon: 'clock',
          order: 0,
          isDefault: true,
        },
        {
          name: t('status-default-in-progress'),
          code: 'IN_PROGRESS',
          description: t('status-default-in-progress-desc'),
          color: '#3498DB', // Blue
          icon: 'alert-circle',
          order: 1,
          isDefault: false,
        },
        {
          name: t('status-default-resolved'),
          code: 'RESOLVED',
          description: t('status-default-resolved-desc'),
          color: '#22C55E', // Green
          icon: 'check-circle',
          order: 2,
          isDefault: false,
        },
      ];
      
      const success = await createDefaultStatuses(defaultStatuses);
      
      if (success) {
        toast.success(t('default-statuses-created'));
        await mutate(); // Refresh alerts after adding defaults
      }
    } catch (error) {
      toast.error(t('error-creating-default-statuses'));
      console.error('Error adding default statuses:', error);
    } finally {
      setIsAddingDefaultStatuses(false);
    }
  };

  // Handle alert resolution
  const handleResolveAlert = async (alertId: string) => {
    const success = await resolveAlert(alertId);
    if (success) {
      // Refetch data to update the UI
      mutate();
    }
  };

  // Add a new function to move alerts to the next status, with optional severity
  const moveToNextStatus = async (alertId: string, nextStatusId: string, comment: string, severity?: string) => {
    try {
      // Create request body with status, comment and optional severity
      const requestBody: { statusId: string; comment: string; severity?: string } = {
        statusId: nextStatusId,
        comment: comment
      };
      
      // Add severity if provided
      if (severity && severity !== 'NOT_SET') {
        requestBody.severity = severity;
      }
      
      const response = await fetch(
        `/api/teams/${teamSlug}/alerts/${alertId}/update-status`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestBody)
        }
      );

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      // Refetch data to update the UI
      await mutate();
      toast.success('Alert status updated successfully');
      return true;
    } catch (error) {
      console.error('Error updating alert status:', error);
      toast.error('Failed to update alert status');
      return false;
    }
  };

  // Handle pagination change
  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  // Reset all filters and clear persistence
  const resetFilters = () => {
    setStartDate(null);
    setEndDate(null);
    setSelectedLocation('');
    setSelectedZone('');
    setSelectedStatus('');
    setSelectedSeverity('');
    setCurrentPage(1);
    
    // Clear persisted filters
    if (typeof window !== 'undefined' && teamSlug) {
      localStorage.removeItem(`alerts-filters-${teamSlug}`);
    }
  };
  
  // Handle tab change
  const handleTabChange = (statusId: string) => {
    setActiveTab(statusId);
    setSelectedStatus(statusId === 'all' ? '' : statusId); // Sync selected status with active tab
    setCurrentPage(1); // Reset to first page when changing tabs
  };

  // Sort statuses by order field
  const sortedStatuses = useMemo(() => {
    if (!statuses) return [];
    return [...statuses].sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [statuses]);

  // Calculate total pages
  const totalPages = Math.ceil(total / limit);

  // Remove individual filter
  const removeFilter = (filterType: string) => {
    switch (filterType) {
      case 'startDate':
        setStartDate(null);
        break;
      case 'endDate':
        setEndDate(null);
        break;
      case 'location':
        setSelectedLocation('');
        setSelectedZone(''); // Also reset zone when location is removed
        break;
      case 'zone':
        setSelectedZone('');
        break;
      case 'status':
        setSelectedStatus('');
        break;
      case 'severity':
        setSelectedSeverity('');
        break;
      default:
        break;
    }
    setCurrentPage(1); // Reset to first page when removing filters
  };



  // Get tenant type information
  const { tenantType } = useTenantAccess();
  
  // Get terminology based on tenant type
  const getAlertTerminology = () => {
    switch (tenantType) {
      case 'PPE':
        return 'PPE compliance violations';
      case 'Farm':
        return 'livestock monitoring violations';
      default:
        return 'compliance violations';
    }
  };

  // Update empty state message
  const renderAlertsList = () => {
    if (isLoading) {
      return <Loading/>;
    } 
    
    if (error) {
      return (
        <div className="py-10 text-center text-red-600 dark:text-red-400">
          Error loading alerts: {error.message}
        </div>
      );
    } 
    
    if (alerts.length === 0) {
      const emptyMessage = tenantType === 'PPE' 
        ? 'No alerts found. All workers are compliant with PPE requirements.'
        : tenantType === 'Farm'
        ? 'No alerts found. All livestock monitoring is compliant.'
        : 'No alerts found. All monitoring is compliant.';
        
      return (
        <div className="py-10 text-center text-gray-500 dark:text-gray-400">
          {emptyMessage}
        </div>
      );
    }
    
    return (
      <AlertsList 
        alerts={alerts} 
        onResolveAlert={handleResolveAlert}
        onMoveToNextStatus={moveToNextStatus}
        statuses={sortedStatuses}
      />
    );
  };

    // Strengthen the check for empty statuses
  if (!isLoading && !isStatusesLoading && !error && !statusesError && Array.isArray(statuses) && statuses.length === 0) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <Card.Body>
            <div className="text-center py-10">
              <div className="mx-auto w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <ExclamationCircleIcon className="h-12 w-12 text-gray-400" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">{t('no-statuses-defined')}</h3>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                {t('alerts-require-statuses')}
              </p>
              <div className="mt-6 flex flex-col items-center space-y-4">
                <Link href={`/teams/${teamSlug}/settings`} passHref>
                  <ButtonFromTheme
                    className="gap-2"
                    icon={<PlusIcon className="h-5 w-5" aria-hidden="true" />}
                  >
                    {t('go-to-status-settings')}
                  </ButtonFromTheme>
                </Link>
                <div className="flex items-center w-full">
                  <div className="mx-4 border-t border-gray-300 flex-grow"></div>
                  <span className="text-sm text-gray-500">{t('or')}</span>
                  <div className="mx-4 border-t border-gray-300 flex-grow"></div>
                </div>
                <ButtonFromTheme
                  onClick={addDefaultStatuses}
                  loading={isAddingDefaultStatuses}
                  className="gap-2"
                  icon={<CheckCircleIcon className="h-5 w-5" aria-hidden="true" />}
                >
                  {t('add-default-statuses')}
                </ButtonFromTheme>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>
    );
  }

  // Handle combined location/zone selection
  const handleLocationZoneChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (!value) {
      // "All Locations" selected
      setSelectedLocation('');
      setSelectedZone('');
      return;
    }

    // Check if it's a location (facility) or zone
    const selectedLocationObj = locations.find(loc => loc.id === value);
    if (selectedLocationObj) {
      // It's a location, select all zones in that location
      setSelectedLocation(value);
      setSelectedZone('');
    } else {
      // It's a zone, find which location it belongs to and set both
      for (const location of locations) {
        const zone = location.zones.find(z => z.id === value);
        if (zone) {
          setSelectedLocation(location.id);
          setSelectedZone(value);
          break;
        }
      }
    }
    setCurrentPage(1); // Reset to first page when changing location/zone
  };

  return (
    <WithLoadingAndError isLoading={isLoading} error={error}>
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="sm:flex sm:items-center sm:justify-between mb-6">
          <div className="sm:flex-auto">
            <h1 className="text-2xl font-normal leading-7 text-gray-900 dark:text-gray-100">
              Alert Management
            </h1>
            <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
              View and manage {getAlertTerminology()}
            </p>
          </div>
        </div>
        
        {/* Status Tabs with Filters */}
        <div className="mt-6">
          <AlertsStatusTabs
            activeTab={activeTab}
            sortedStatuses={sortedStatuses}
            stats={stats}
            total={total}
            primaryColor={primaryColor!}
            handleTabChange={handleTabChange}
            // Filter props
            startDate={startDate}
            endDate={endDate}
            selectedLocation={selectedLocation}
            selectedZone={selectedZone}
            selectedStatus={selectedStatus}
            selectedSeverity={selectedSeverity}
            locations={locations}
            severities={severities}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
            onLocationChange={handleLocationZoneChange}
            onZoneChange={e => setSelectedZone(e.target.value)}
            onStatusChange={e => setSelectedStatus(e.target.value)}
            onSeverityChange={e => setSelectedSeverity(e.target.value)}
            onResetFilters={resetFilters}
            formatDateForDisplay={formatDateForDisplay}
          />
        </div>

        {/* Active Filters Display - Now below status tabs */}
        <AlertsActiveFilters
          startDate={startDate}
          endDate={endDate}
          selectedLocation={selectedLocation}
          selectedZone={selectedZone}
          selectedStatus={selectedStatus}
          selectedSeverity={selectedSeverity}
          activeTab={activeTab}
          locations={locations}
          statuses={statuses}
          formatDateForDisplay={formatDateForDisplay}
          getSeverityColor={getSeverityColor}
          removeFilter={removeFilter}
          resetFilters={resetFilters}
        />
        
        {/* Alerts List */}
        <div className="mt-4 overflow-hidden sm:rounded-md">
          {renderAlertsList()}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <AlertsPagination 
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </WithLoadingAndError>
  );
};