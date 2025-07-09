import React from 'react';
import { DetectionStatus } from '@prisma/client';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import { statusOptions, timeRangeOptions, viewOptions } from '../constants';
import { LocationWithAnimalsAndZonesAndVendors } from 'hooks/useLocationHooks';

interface FilterControlsProps {
    locations: LocationWithAnimalsAndZonesAndVendors[];
    locationDetails: any;
    filters: {
        selectedLocationId: string;
        selectedZoneId: string;
        selectedDeviceId: string;
        selectedTimeframe: string;
        selectedView: string;
        selectedStatus: DetectionStatus | '';
        selectedType: string;
    };
    handlers: {
        handleLocationChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
        handleZoneChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
        handleDeviceChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
        handleTimeframeChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
        handleViewChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
        handleStatusChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
        handleTypeChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
        handleRefresh: () => void;
        handleClearFilters: () => void;
    };
    livestockTypes: string[];
}

export const FilterControls: React.FC<FilterControlsProps> = ({
    locations,
    locationDetails,
    filters,
    handlers,
    livestockTypes
}) => {
    // Get the available zones based on selected location
    const availableZones = filters.selectedLocationId && locationDetails?.Zone 
        ? locationDetails.Zone 
        : [];

    // Get the available devices based on selected zone
    const availableDevices = filters.selectedZoneId
        ? locationDetails?.Zone?.find(zone => zone.id === filters.selectedZoneId)?.devices || []
        : [];

    return (
        <div className="bg-surfaceColor border border-borderColor mb-6 p-4 rounded-lg shadow-sm">
            {/* First Row: Location, Zone, Device, Time Range */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-4">
                {/* Location Select */}
                <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--header-color)' }}>Location</label>
                    <select
                        style={{
                            borderColor: 'var(--border-color)',
                            backgroundColor: 'var(--background-color)',
                            color: 'var(--text-color)',
                            borderWidth: '1px',
                            borderStyle: 'solid'
                        }}
                        className="block w-full rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm transition-colors"
                        value={filters.selectedLocationId}
                        onChange={handlers.handleLocationChange}
                        onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--hover-color)'}
                        onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--background-color)'}
                    >
                        <option value="">All Locations</option>
                        {locations?.map((location) => (
                            <option key={location.id} value={location.id}>
                                {location.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Zone Select */}
                <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--header-color)' }}>Zone</label>
                    <select
                        style={{
                            borderColor: 'var(--border-color)',
                            backgroundColor: 'var(--background-color)',
                            color: 'var(--text-color)',
                            borderWidth: '1px',
                            borderStyle: 'solid'
                        }}
                        className="block w-full rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm transition-colors"
                        value={filters.selectedZoneId}
                        onChange={handlers.handleZoneChange}
                        disabled={!filters.selectedLocationId}
                        onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--hover-color)'}
                        onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--background-color)'}
                    >
                        <option value="">All Zones</option>
                        {availableZones.map((zone) => (
                            <option key={zone.id} value={zone.id}>
                                {zone.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Device Select */}
                <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--header-color)' }}>Device</label>
                    <select
                        style={{
                            borderColor: 'var(--border-color)',
                            backgroundColor: 'var(--background-color)',
                            color: 'var(--text-color)',
                            borderWidth: '1px',
                            borderStyle: 'solid'
                        }}
                        className="block w-full rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm transition-colors"
                        value={filters.selectedDeviceId}
                        onChange={handlers.handleDeviceChange}
                        disabled={!filters.selectedZoneId}
                        onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--hover-color)'}
                        onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--background-color)'}
                    >
                        <option value="">All Devices</option>
                        {availableDevices.map((device) => (
                            <option key={device.id} value={device.id}>
                                {device.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Time Range Select */}
                <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--header-color)' }}>Time Range</label>
                    <select
                        style={{
                            borderColor: 'var(--border-color)',
                            backgroundColor: 'var(--background-color)',
                            color: 'var(--text-color)',
                            borderWidth: '1px',
                            borderStyle: 'solid'
                        }}
                        className="block w-full rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm transition-colors"
                        value={filters.selectedTimeframe}
                        onChange={handlers.handleTimeframeChange}
                        onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--hover-color)'}
                        onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--background-color)'}
                    >
                        {timeRangeOptions.map(option => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Second Row: View, Status, Type, Action Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {/* View Select */}
                <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--header-color)' }}>View</label>
                    <select
                        style={{
                            borderColor: 'var(--border-color)',
                            backgroundColor: 'var(--background-color)',
                            color: 'var(--text-color)',
                            borderWidth: '1px',
                            borderStyle: 'solid'
                        }}
                        className="block w-full rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm transition-colors"
                        value={filters.selectedView}
                        onChange={handlers.handleViewChange}
                        onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--hover-color)'}
                        onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--background-color)'}
                    >
                        {viewOptions.map(option => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Status Select */}
                <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--header-color)' }}>Status</label>
                    <select
                        style={{
                            borderColor: 'var(--border-color)',
                            backgroundColor: 'var(--background-color)',
                            color: 'var(--text-color)',
                            borderWidth: '1px',
                            borderStyle: 'solid'
                        }}
                        className="block w-full rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm transition-colors"
                        value={filters.selectedStatus}
                        onChange={handlers.handleStatusChange}
                        onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--hover-color)'}
                        onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--background-color)'}
                    >
                        {statusOptions.map(option => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Livestock Type Select */}
                <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--header-color)' }}>Livestock Type</label>
                    <select
                        style={{
                            borderColor: 'var(--border-color)',
                            backgroundColor: 'var(--background-color)',
                            color: 'var(--text-color)',
                            borderWidth: '1px',
                            borderStyle: 'solid'
                        }}
                        className="block w-full rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm transition-colors"
                        value={filters.selectedType}
                        onChange={handlers.handleTypeChange}
                        onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--hover-color)'}
                        onMouseOut={e => e.currentTarget.style.backgroundColor = 'var(--background-color)'}
                    >
                        <option value="">All Types</option>
                        {livestockTypes.map(type => (
                            <option key={type} value={type}>
                                {type}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Action Buttons */}
                <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--header-color)' }}>Actions</label>
                    <div className="grid grid-cols-2 gap-2">
                        {/* Refresh Button */}
                        <ButtonFromTheme
                            className="flex items-center justify-center px-2 py-2 rounded-md text-white font-normal text-sm"
                            onClick={handlers.handleRefresh}
                        >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            Refresh
                        </ButtonFromTheme>

                        {/* Clear Filters Button */}
                        <button
                            className="flex items-center justify-center px-2 py-2 rounded-md border border-borderColor text-textColor hover:bg-backgroundColor dark:hover:bg-surfaceColor font-normal text-sm transition-colors"
                            onClick={handlers.handleClearFilters}
                        >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Clear
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
