import { useState, useEffect, useMemo, useCallback } from 'react';
import { subDays, format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { Error as ErrorComponent, Loading, WithLoadingAndError } from '@/components/shared';
import useLocations, { useLocationDetails, LocationWithAnimalsAndZonesAndVendors } from 'hooks/useLocationHooks';
import useOrgTheme from 'hooks/useOrgTheme';
import { getWebvisUrl } from '@/lib/config/webvis';
import { useTranslation } from 'next-i18next';
import { toast } from 'react-hot-toast';
import DashboardHeader from '@/components/shared/DashboardHeader';
import DashboardFilters from './components/DashboardFilters';
import AnimalCardsSection from './components/AnimalCardsSection';
import ChartSection from './components/ChartSection';
import ZoneChartSection from './components/ZoneChartSection';
import { defaultHeaders } from '@/lib/common';
import { useLivestockCount } from 'hooks/useLivestockCount';
import { useLivestockSummary } from 'hooks/useLivestockSummary';
import { DetectionStatus } from '@prisma/client';

// Helper functions to extract animal information from location details
const getAnimalCounts = (locationDetails?: LocationWithAnimalsAndZonesAndVendors) => {
    if (!locationDetails?.Animal || locationDetails.Animal.length === 0) {
        return {
            totalActive: 0,
            totalInactive: 0,
            totalAnimals: 0
        };
    }

    // Calculate totals by summing the active and inactive animals
    const totalActive = locationDetails.Animal.reduce(
        (total, animal) => total + (animal.activeAnimal || 0),
        0
    );

    const totalInactive = locationDetails.Animal.reduce(
        (total, animal) => total + (animal.inactiveAnimal || 0),
        0
    );

    return {
        totalActive,
        totalInactive,
        totalAnimals: totalActive + totalInactive
    };
};

// Define interfaces for our data structures
interface TimeSeriesData {
    date: string;
    count: number;
    [animalType: string]: string | number;
}

interface ZoneData {
    id: string;
    name: string;
    bulls: number;
    cows: number;
    calves: number;
    count: number;
    percentage: number;
}

// Fetch time series data using WebVis URL (similar to history.tsx)
const fetchTimeSeriesData = async (
    webvisUrl: string,
    startDate: Date,
    endDate: Date
): Promise<TimeSeriesData[]> => {
    try {
        if (!webvisUrl) {
            return [];
        }

        const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const params = new URLSearchParams();

        params.append('start', format(toZonedTime(startDate, TZ), "yyyy-MM-dd'T'HH:mm:ssXXX"));
        params.append('end', format(toZonedTime(endDate, TZ), "yyyy-MM-dd'T'HH:mm:ssXXX"));
        params.append('aggregate', 'day'); // Aggregate data by day for the chart

        const response = await fetch(
            `${webvisUrl}/analytics/time-series?${params.toString()}`,
            { headers: defaultHeaders }
        );

        if (!response.ok) {
            throw new Error(`WebVis API responded with status: ${response.status}`);
        }

        const result = await response.json();

        if (!result.data || !Array.isArray(result.data)) {
            console.warn('Unexpected data format from WebVis API', result);
            return [];
        }

        // Transform the WebVis data to match our required TimeSeriesData format
        return result.data.map((item: any) => ({
            date: format(new Date(item.date), 'yyyy-MM-dd'),
            count: item.total || 0,
            Bulls: item.bulls || 0,
            Cows: item.cows || 0,
            Calves: item.calves || 0
        }));
    } catch (error) {
        console.error('Error fetching time series data:', error);
        throw error;
    }
};

// Fetch zone data using WebVis URL (similar pattern to time series)
const fetchZoneData = async (webvisUrl: string): Promise<ZoneData[]> => {
    try {
        if (!webvisUrl) {
            return [];
        }

        const response = await fetch(
            `${webvisUrl}/analytics/zones`,
            { headers: defaultHeaders }
        );

        if (!response.ok) {
            throw new Error(`WebVis API responded with status: ${response.status}`);
        }

        const result = await response.json();

        if (!result.data || !Array.isArray(result.data)) {
            console.warn('Unexpected data format from WebVis API', result);
            return [];
        }

        // Calculate total animals across all zones
        const totalAnimals = result.data.reduce((sum: number, zone: any) =>
            sum + (zone.total || 0), 0);

        // Transform and return the data
        return result.data.map((zone: any) => ({
            id: zone.id || `zone-${zone.name}`,
            name: zone.name,
            bulls: zone.bulls || 0,
            cows: zone.cows || 0,
            calves: zone.calves || 0,
            count: zone.total || 0,
            percentage: totalAnimals > 0 ? Math.round((zone.total / totalAnimals) * 100) : 0
        }));
    } catch (error) {
        console.error('Error fetching zone data:', error);
        throw error;
    }
};

// Fallback for time series data when API fails
const getEmptyTimeSeriesData = (startDate: Date, endDate: Date, locationDetails?: LocationWithAnimalsAndZonesAndVendors): TimeSeriesData[] => {
    const days = Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
    const results = [];

    // Get animal types from location details or use defaults
    const animalTypes = locationDetails?.Animal?.map(animal => animal.name) || ['Bulls', 'Cows', 'Calves'];

    for (let i = 0; i <= days; i++) {
        const currentDate = new Date(startDate);
        currentDate.setDate(currentDate.getDate() + i);

        const entry: TimeSeriesData = {
            date: format(currentDate, 'yyyy-MM-dd'),
            count: 0,
        };

        // Add empty counts for each animal type
        animalTypes.forEach(type => {
            entry[type] = 0;
        });

        results.push(entry);
    }

    return results;
};

// Add this debug component to diagnose data flow issues
const DebugDataDisplay = ({ data, title }: { data: any; title: string }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    
    return (
        <div className="bg-white rounded-lg p-4 mb-4 border border-gray-200">
            <div className="flex justify-between items-center cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
                <h3 className="text-sm font-medium">{title} {data ? `(${Array.isArray(data) ? data.length : 'Object'})` : '(No data)'}</h3>
                <button>{isExpanded ? '▲' : '▼'}</button>
            </div>
            
            {isExpanded && data && (
                <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-auto max-h-32">
                    {JSON.stringify(data, null, 2)}
                </pre>
            )}
        </div>
    );
};

const FarmDashboard = ({ teamSlug }: { teamSlug: string }) => {
    const { t } = useTranslation('common');
    const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

    // States for UI control
    const [selectedLocationId, setSelectedLocationId] = useState<string>('all');
    const [selectedZoneId, setSelectedZoneId] = useState<string>('');
    const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
    const [selectedStatus, setSelectedStatus] = useState<DetectionStatus | ''>('');
    const [selectedType, setSelectedType] = useState<string>('');
    const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
    const [showFilters, setShowFilters] = useState(false);
    const [currentTime, setCurrentTime] = useState<string>(
        new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        })
    );

    // Data loading states
    const [timeSeriesLoading, setTimeSeriesLoading] = useState<boolean>(false);
    const [timeSeriesError, setTimeSeriesError] = useState<Error | null>(null);
    const [timeSeriesData, setTimeSeriesData] = useState<TimeSeriesData[]>([]);

    const [zoneLoading, setZoneLoading] = useState<boolean>(false);
    const [zoneError, setZoneError] = useState<Error | null>(null);
    const [zoneData, setZoneData] = useState<ZoneData[]>([]);

    // Date filter states
    const [filters, setFilters] = useState({
        start: toZonedTime(subDays(new Date(), 7), TZ),
        end: toZonedTime(new Date(), TZ),
    });
    const [startDate, setStartDate] = useState(filters.start);
    const [endDate, setEndDate] = useState(filters.end);

    // Fetch needed data from hooks
    const { theme, loading: themeLoading } = useOrgTheme(teamSlug);
    const { locationDetails, isLoading: locationDetailsLoading, mutateLocationDetails } = useLocationDetails(
        teamSlug,
        selectedLocationId !== 'all' ? selectedLocationId : ''
    );
    const { locations, isLoading: locationsLoading, isError: locationsError, mutateLocations } = useLocations(teamSlug);
    const WEBVIS_URL = getWebvisUrl('DATA', selectedLocationId);

    // Create livestock filters to match the Records page approach - EXACTLY matching FarmRecords
    const livestockFilters = useMemo(() => ({
        locationId: selectedLocationId !== 'all' ? selectedLocationId : undefined,
        zoneId: selectedZoneId || undefined,
        deviceId: selectedDeviceId || undefined,
        status: selectedStatus as DetectionStatus | undefined,
        type: selectedType || undefined,
        startDate: format(filters.start, 'yyyy-MM-dd'),
        endDate: format(filters.end, 'yyyy-MM-dd'),
        page: 1,
        limit: 100 // Increased limit to get more data
    }), [
        selectedLocationId,
        selectedZoneId,
        selectedDeviceId,
        selectedStatus,
        selectedType,
        filters.start,
        filters.end
    ]);

    // Create summary filters (without pagination)
    const summaryFilters = useMemo(() => ({
        locationId: selectedLocationId !== 'all' ? selectedLocationId : undefined,
        zoneId: selectedZoneId || undefined,
        deviceId: selectedDeviceId || undefined,
        startDate: format(filters.start, 'yyyy-MM-dd'),
        endDate: format(filters.end, 'yyyy-MM-dd')
    }), [
        selectedLocationId,
        selectedZoneId,
        selectedDeviceId,
        filters.start,
        filters.end
    ]);

    // Fetch livestock count data
    const {
        isLoading: livestockCountLoading,
        error: livestockCountError,
        data: livestockCounts,
        fetchData: fetchLivestockData
    } = useLivestockCount(livestockFilters);

    // Fetch summary data
    const {
        isLoading: summaryLoading,
        error: summaryError,
        data: summaryData,
        fetchSummary
    } = useLivestockSummary(summaryFilters);

    // Calculate animal statistics from locationDetails or use summary data
    const getAnimalCountsFromData = useCallback(() => {
        if (summaryData) {
            return {
                totalActive: summaryData.statusCounts.approved + summaryData.statusCounts.modified,
                totalInactive: summaryData.statusCounts.pending + summaryData.statusCounts.rejected,
                totalAnimals: summaryData.totalAnimals
            };
        }
        return getAnimalCounts(locationDetails);
    }, [summaryData, locationDetails]);

    const { totalActive, totalInactive, totalAnimals } = getAnimalCountsFromData();

    // Fetch time series data when filters or location changes
    const fetchTimeSeriesDataForDashboard = useCallback(async () => {
        // Set loading state regardless of location selection
        setTimeSeriesLoading(true);
        setTimeSeriesError(null);

        try {
            // Use livestock data to enhance time series if available
            let data: TimeSeriesData[] = [];
            
            if (livestockCounts && livestockCounts.length > 0) {
                console.log('Using livestock counts for time series data', livestockCounts.length);
                
                // Group by date (following pattern from FarmRecords.tsx TrendsView)
                const dateMap: Record<string, Record<string, number>> = {};
                
                // Initialize with all dates in the range
                const dayDiff = Math.ceil((filters.end.getTime() - filters.start.getTime()) / (1000 * 60 * 60 * 24));
                for (let i = 0; i <= dayDiff; i++) {
                    const currentDate = new Date(filters.start);
                    currentDate.setDate(currentDate.getDate() + i);
                    const dateStr = format(currentDate, 'yyyy-MM-dd');
                    dateMap[dateStr] = { count: 0 };
                }
                
                // Add livestock counts to the map
                livestockCounts.forEach(item => {
                    const dateStr = item.timestamp.split('T')[0];
                    if (!dateMap[dateStr]) {
                        dateMap[dateStr] = { count: 0 };
                    }
                    
                    // Add type if not exists
                    if (!dateMap[dateStr][item.type]) {
                        dateMap[dateStr][item.type] = 0;
                    }
                    
                    // Increment counts
                    dateMap[dateStr][item.type] += item.count;
                    dateMap[dateStr].count += item.count;
                });
                
                // Convert to array format expected by ChartSection
                data = Object.entries(dateMap).map(([date, values]) => ({
                    date,
                    ...values
                }));
                
                // Sort by date
                data.sort((a, b) => a.date.localeCompare(b.date));
                
            } else if (selectedLocationId !== 'all' && WEBVIS_URL) {
                // Fallback to original WebVis API
                data = await fetchTimeSeriesData(
                    WEBVIS_URL,
                    filters.start,
                    filters.end
                );
            }

            if (!data || data.length === 0) {
                // If no data returned, use the fallback with date range
                console.log('No time series data found, using fallback');
                setTimeSeriesData(getEmptyTimeSeriesData(filters.start, filters.end, locationDetails));
            } else {
                console.log('Setting time series data', data.length, data[0]);
                setTimeSeriesData(data);
            }
        } catch (error) {
            console.error('Failed to fetch time series data:', error);
            setTimeSeriesError(error instanceof Error ? error : new Error('Failed to fetch time series data'));
            // Use fallback data on error
            setTimeSeriesData(getEmptyTimeSeriesData(filters.start, filters.end, locationDetails));
            toast.error('Failed to load chart data. Using placeholder data instead.');
        } finally {
            setTimeSeriesLoading(false);
        }
    }, [WEBVIS_URL, selectedLocationId, filters.start, filters.end, locationDetails, livestockCounts]);

    // Fetch zone data when location changes
    const fetchZoneDataForDashboard = useCallback(async () => {
        // Set loading state regardless of location selection
        setZoneLoading(true);
        setZoneError(null);

        try {
            // Use livestock data to build zone data if available
            let data: ZoneData[] = [];
            
            if (livestockCounts && livestockCounts.length > 0 && locationDetails?.Zone) {
                console.log('Using livestock counts for zone data');
                // Group livestock data by zone
                const zoneMap = new Map<string, ZoneData>();
                
                // Initialize all zones from locationDetails
                locationDetails.Zone.forEach(zone => {
                    zoneMap.set(zone.id, {
                        id: zone.id,
                        name: zone.name,
                        bulls: 0,
                        cows: 0,
                        calves: 0,
                        count: 0,
                        percentage: 0
                    });
                });
                
                // Add counts from livestock data
                livestockCounts.forEach(detection => {
                    if (!detection.zoneId) return;
                    
                    if (!zoneMap.has(detection.zoneId)) {
                        zoneMap.set(detection.zoneId, {
                            id: detection.zoneId,
                            name: detection.zoneName || 'Unknown Zone',
                            bulls: 0,
                            cows: 0,
                            calves: 0,
                            count: 0,
                            percentage: 0
                        });
                    }
                    
                    const zone = zoneMap.get(detection.zoneId)!;
                    zone.count += detection.count;
                    
                    // Categorize by animal type
                    const animalType = detection.type.toLowerCase();
                    if (animalType.includes('bull')) {
                        zone.bulls += detection.count;
                    } else if (animalType.includes('cow')) {
                        zone.cows += detection.count;
                    } else if (animalType.includes('calf')) {
                        zone.calves += detection.count;
                    }
                });
                
                // Calculate total animals across all zones
                const totalAnimals = Array.from(zoneMap.values()).reduce((sum, zone) => sum + zone.count, 0);
                
                // Calculate percentages
                data = Array.from(zoneMap.values()).map(zone => ({
                    ...zone,
                    percentage: totalAnimals > 0 ? Math.round((zone.count / totalAnimals) * 100) : 0
                }));
                
            } else if (selectedLocationId !== 'all' && WEBVIS_URL) {
                // Fallback to original WebVis API
                data = await fetchZoneData(WEBVIS_URL);
            }
            
            console.log('Setting zone data', data.length);
            setZoneData(data);
        } catch (error) {
            console.error('Failed to fetch zone data:', error);
            setZoneError(error instanceof Error ? error : new Error('Failed to fetch zone data'));
            setZoneData([]);
            toast.error('Failed to load zone data.');
        } finally {
            setZoneLoading(false);
        }
    }, [WEBVIS_URL, selectedLocationId, livestockCounts, locationDetails]);

    // Fetch data when filters or location changes
    useEffect(() => {
        fetchTimeSeriesDataForDashboard();
    }, [fetchTimeSeriesDataForDashboard]);

    useEffect(() => {
        fetchZoneDataForDashboard();
    }, [fetchZoneDataForDashboard]);

    // Update livestock data when filters change
    useEffect(() => {
        if (teamSlug) {
            console.log('Fetching livestock data with filters:', livestockFilters);
            fetchLivestockData(livestockFilters);
            fetchSummary(summaryFilters);
        }
    }, [teamSlug, livestockFilters, summaryFilters, fetchLivestockData, fetchSummary]);

    // Add an effect to force fetch data on initial load
    useEffect(() => {
        if (teamSlug) {
            // Force initial data fetch
            fetchLivestockData(livestockFilters);
            fetchSummary(summaryFilters);
        }
    }, [teamSlug]); // Only run on initial component mount

    // Add an effect to immediately update charts when livestock data changes
    useEffect(() => {
        if (livestockCounts) {
            console.log('Livestock data updated, refreshing charts');
            fetchTimeSeriesDataForDashboard();
            fetchZoneDataForDashboard();
        }
    }, [livestockCounts, fetchTimeSeriesDataForDashboard, fetchZoneDataForDashboard]);

    // Update current time periodically
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(
                new Date().toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit'
                })
            );
        }, 60000);

        return () => clearInterval(interval);
    }, []);

    // Handler functions
    const handleDateChange = (date: Date) => {
        const newDate = date || new Date();
        const startOfDay = new Date(newDate);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(newDate);
        endOfDay.setHours(23, 59, 59, 999);

        setStartDate(toZonedTime(startOfDay, TZ));
        setEndDate(toZonedTime(endOfDay, TZ));

        setFilters({
            ...filters,
            start: toZonedTime(startOfDay, TZ),
            end: toZonedTime(endOfDay, TZ),
        });
    };

    const handleSearch = () => {
        console.log('🔍 handleSearch with dates:', { startDate, endDate });
        setFilters({
            ...filters,
            start: startDate,
            end: endDate,
        });
    };

    const handleQuickDateFilter = (days: number) => {
        console.log('🔍 handleQuickDateFilter with days:', days);
        const end = new Date();
        const start = subDays(end, days);

        const newStartDate = toZonedTime(start, TZ);
        const newEndDate = toZonedTime(end, TZ);

        setStartDate(newStartDate);
        setEndDate(newEndDate);

        setFilters({
            ...filters,
            start: newStartDate,
            end: newEndDate,
        });
    };

    const handleLocationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newLocationId = e.target.value;
        setSelectedLocationId(newLocationId);
        // Reset dependent filters when location changes
        setSelectedZoneId('');
        setSelectedDeviceId('');
    };

    const handleZoneChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newZoneId = e.target.value;
        setSelectedZoneId(newZoneId);
        // Reset device filter
        setSelectedDeviceId('');
    };

    const handleDeviceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedDeviceId(e.target.value);
    };

    const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedStatus(e.target.value as DetectionStatus | '');
    };

    const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedType(e.target.value);
    };

    const handleRefresh = async () => {
        toast.success('Refreshing dashboard data...');

        // Refresh data from hooks
        if (selectedLocationId !== 'all') {
            await mutateLocationDetails();
        }
        await mutateLocations();

        // Refresh chart data
        fetchTimeSeriesDataForDashboard();
        fetchZoneDataForDashboard();
        
        // Refresh livestock data
        fetchLivestockData(livestockFilters);
        fetchSummary(summaryFilters);
    };

    // Check if loading or error state
    const isLoading = themeLoading || locationsLoading;
    const isError = locationsError;

    // Create a wrapper component for handling loading and error states for individual sections
    const WithSectionLoadingAndError = ({
        isLoading,
        error,
        children
    }: {
        isLoading: boolean,
        error: Error | null,
        children: React.ReactNode
    }) => {
        if (isLoading) {
            return (
                <Loading />
            );
        }

        if (error) {
            return (
                <ErrorComponent />
            );
        }

        return <>{children}</>;
    };

    return (
        <WithLoadingAndError isLoading={isLoading} error={isError}>
            <DashboardHeader
                title={t('farm_dashboard')}
                primaryColor={theme?.primaryColor || '#16355D'}
                currentTime={currentTime}
                formattedDate={format(filters.start, 'EEEE, dd MMMM yyyy')}
                showDatePicker={true}
                selectedDate={filters.start}
                onDateChange={handleDateChange}
            />

            <div className="p-4 pt-2 lg:px-8 -mt-24 relative z-10">
                <div className="w-full">
                    {/* Overview Section with Animal Cards */}
                    <AnimalCardsSection
                        totalAnimals={totalAnimals}
                        totalActive={totalActive}
                        totalInactive={totalInactive}
                        locationDetails={locationDetails}
                        selectedLocationId={selectedLocationId}
                        theme={theme}
                    />

                    {/* Controls Section - Filters, location selector, etc. */}
                    <DashboardFilters
                        viewMode={viewMode}
                        setViewMode={setViewMode}
                        showFilters={showFilters}
                        setShowFilters={setShowFilters}
                        selectedLocationId={selectedLocationId}
                        handleLocationChange={handleLocationChange}
                        handleRefresh={handleRefresh}
                        locations={locations}
                        dateFilterProps={{
                            filters,
                            startDate,
                            endDate,
                            setStartDate,
                            setEndDate,
                            handleSearch,
                            handleQuickDateFilter,
                            showFilters,
                            theme
                        }}
                        theme={theme}
                    />

                    {/* Uncomment for debugging - helps diagnose data issues */}
                    {process.env.NODE_ENV === 'development' && (
                        <div className="mb-4">
                            <DebugDataDisplay data={livestockCounts} title="Livestock Data" />
                            <DebugDataDisplay data={timeSeriesData} title="Chart Data" />
                            <DebugDataDisplay data={zoneData} title="Zone Data" />
                            <DebugDataDisplay data={summaryData} title="Summary Data" />
                            <DebugDataDisplay data={livestockFilters} title="Current Filters" />
                        </div>
                    )}

                    {/* Extended Filters - Only show when filters are visible */}
                    {showFilters && (
                        <div className="bg-white rounded-lg p-4 mb-6 shadow-sm">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {/* Zone Filter - Only show if location is selected */}
                                {selectedLocationId !== 'all' && locationDetails?.Zone && (
                                    <div>
                                        <label htmlFor="zone-select" className="block text-sm font-medium text-gray-700 mb-1">
                                            {t('zone')}
                                        </label>
                                        <select
                                            id="zone-select"
                                            className="w-full rounded-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                            value={selectedZoneId}
                                            onChange={handleZoneChange}
                                        >
                                            <option value="">{t('all_zones')}</option>
                                            {locationDetails.Zone.map((zone) => (
                                                <option key={zone.id} value={zone.id}>
                                                    {zone.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                {/* Device Filter - Only show if zone is selected */}
                                {selectedZoneId && locationDetails?.Zone && (
                                    <div>
                                        <label htmlFor="device-select" className="block text-sm font-medium text-gray-700 mb-1">
                                            {t('device')}
                                        </label>
                                        <select
                                            id="device-select"
                                            className="w-full rounded-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                            value={selectedDeviceId}
                                            onChange={handleDeviceChange}
                                        >
                                            <option value="">{t('all_devices')}</option>
                                            {locationDetails.Zone
                                                .find(z => z.id === selectedZoneId)?.devices?.map((device) => (
                                                    <option key={device.id} value={device.id}>
                                                        {device.name}
                                                    </option>
                                                ))}
                                        </select>
                                    </div>
                                )}

                                {/* Status Filter */}
                                <div>
                                    <label htmlFor="status-select" className="block text-sm font-medium text-gray-700 mb-1">
                                        {t('status')}
                                    </label>
                                    <select
                                        id="status-select"
                                        className="w-full rounded-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        value={selectedStatus}
                                        onChange={handleStatusChange}
                                    >
                                        <option value="">{t('all_statuses')}</option>
                                        <option value="PENDING">{t('pending')}</option>
                                        <option value="APPROVED">{t('approved')}</option>
                                        <option value="REJECTED">{t('rejected')}</option>
                                        <option value="MODIFIED">{t('modified')}</option>
                                    </select>
                                </div>

                                {/* Type Filter - Only show types found in the data */}
                                {livestockCounts && livestockCounts.length > 0 && (
                                    <div>
                                        <label htmlFor="type-select" className="block text-sm font-medium text-gray-700 mb-1">
                                            {t('type')}
                                        </label>
                                        <select
                                            id="type-select"
                                            className="w-full rounded-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                            value={selectedType}
                                            onChange={handleTypeChange}
                                        >
                                            <option value="">{t('all_types')}</option>
                                            {Array.from(new Set(livestockCounts.map(item => item.type))).map(type => (
                                                <option key={type} value={type}>
                                                    {type}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Charts Section */}
                    <div className="grid grid-cols-1 gap-6">
                        {/* Animal Count Trend Chart */}
                        <WithSectionLoadingAndError 
                            isLoading={timeSeriesLoading || livestockCountLoading} 
                            error={timeSeriesError || (livestockCountError ? new Error(livestockCountError) : null)}
                        >
                            {viewMode === 'chart' ? (
                                <ChartSection
                                    timeSeriesData={timeSeriesData}
                                    viewMode={viewMode}
                                    selectedLocationId={selectedLocationId}
                                    theme={theme}
                                />
                            ) : (
                                <div className="bg-white rounded-lg p-4 shadow-sm">
                                    <h2 className="text-lg font-medium text-gray-900 mb-4">
                                        {t('livestock_count_table')}
                                    </h2>
                                    {timeSeriesData && timeSeriesData.length > 0 ? (
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full divide-y divide-gray-200">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            {t('date')}
                                                        </th>
                                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            {t('total_count')}
                                                        </th>
                                                        {timeSeriesData[0] && Object.keys(timeSeriesData[0])
                                                            .filter(key => key !== 'date' && key !== 'count')
                                                            .map((type) => (
                                                                <th key={type} scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                                    {type}
                                                                </th>
                                                            ))}
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-200">
                                                    {timeSeriesData.map((data, index) => (
                                                        <tr key={`time-series-${index}`}>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                {data.date}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                {data.count}
                                                            </td>
                                                            {Object.keys(data)
                                                                .filter(key => key !== 'date' && key !== 'count')
                                                                .map((type) => (
                                                                    <td key={`${type}-${index}`} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                        {data[type]}
                                                                    </td>
                                                                ))}
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="text-center py-8 text-gray-500">
                                            {t('no_data_available')}
                                        </div>
                                    )}
                                </div>
                            )}
                        </WithSectionLoadingAndError>

                        {/* Zone-wise Count Section - Only show for specific location */}
                        {selectedLocationId !== 'all' && (
                            <WithSectionLoadingAndError 
                                isLoading={zoneLoading} 
                                error={zoneError}
                            >
                                {viewMode === 'chart' ? (
                                    <ZoneChartSection
                                        zoneData={zoneData}
                                        viewMode={viewMode}
                                        theme={theme}
                                    />
                                ) : (
                                    <div className="bg-white rounded-lg p-4 shadow-sm">
                                        <h2 className="text-lg font-medium text-gray-900 mb-4">
                                            {t('zone_count_table')}
                                        </h2>
                                        {zoneData && zoneData.length > 0 ? (
                                            <div className="overflow-x-auto">
                                                <table className="min-w-full divide-y divide-gray-200">
                                                    <thead className="bg-gray-50">
                                                        <tr>
                                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                                {t('zone')}
                                                            </th>
                                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                                {t('total_count')}
                                                            </th>
                                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                                {t('bulls')}
                                                            </th>
                                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                                {t('cows')}
                                                            </th>
                                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                                {t('calves')}
                                                            </th>
                                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                                {t('percentage')}
                                                            </th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="bg-white divide-y divide-gray-200">
                                                        {zoneData.map((zone) => (
                                                            <tr key={zone.id}>
                                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                    {zone.name}
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                    {zone.count}
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                    {zone.bulls}
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                    {zone.cows}
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                    {zone.calves}
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                                    {zone.percentage}%
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        ) : (
                                            <div className="text-center py-8 text-gray-500">
                                                {t('no_zone_data_available')}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </WithSectionLoadingAndError>
                        )}

                        {/* Show alternative content when no data is available */}
                        {(!timeSeriesData || timeSeriesData.length === 0) && (
                            <div className="bg-white rounded-lg p-8 shadow-sm text-center">
                                <h2 className="text-xl font-medium text-gray-900 mb-4">
                                    {t('no_data_available')}
                                </h2>
                                <p className="text-gray-600 mb-6">
                                    {t('try_different_filters')}
                                </p>
                                <button
                                    onClick={() => setShowFilters(true)}
                                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                >
                                    {t('adjust_filters')}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </WithLoadingAndError>
    );
};

export default FarmDashboard;
