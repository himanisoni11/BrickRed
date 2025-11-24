import React, { useState, useEffect, useRef } from 'react';
import { FiFilter, FiChevronDown } from 'react-icons/fi';
import { LocationWithZones } from './types';

interface CameraFiltersProps {
  locationFilter: string;
  zoneFilter: string;
  locationsWithZones: LocationWithZones[];
  onFilterChange: (locationFilter: string, zoneFilter: string) => void;
}

const CameraFilters: React.FC<CameraFiltersProps> = ({
  locationFilter,
  zoneFilter,
  locationsWithZones,
  onFilterChange,
}) => {
  const [showFilterDropdown, setShowFilterDropdown] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowFilterDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Get display text for the filter button
  const getFilterDisplayText = () => {
    if (locationFilter === 'All' && zoneFilter === 'All') {
      return 'All Cameras';
    } else if (zoneFilter === 'All') {
      return `All in ${locationFilter}`;
    } else {
      return `${zoneFilter} ${locationFilter !== 'All' ? `(${locationFilter})` : ''}`;
    }
  };

  // Ensure locationsWithZones is always an array
  const safeLocationsWithZones = Array.isArray(locationsWithZones)
    ? locationsWithZones
    : [];

  return (
    <div className="mb-6 flex justify-between items-center">
      <h3 className="text-2xl leading-6 font-semibold text-headerColor">
        Camera Monitoring
        <span className="block mt-1 text-sm font-normal text-textColor">
          Live feed from all connected cameras
        </span>
      </h3>
      <div className="relative" ref={dropdownRef}>
        <button
          className="flex items-center justify-between text-sm border rounded-lg px-4 py-2 shadow-sm"
          style={{
            background: 'var(--surface-color)',
            color: 'var(--text-color)',
            borderColor: 'var(--border-color)',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--hover-color)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'var(--surface-color)')}
          onClick={() => setShowFilterDropdown(!showFilterDropdown)}
        >
          <div className="flex items-center">
            <FiFilter className="h-4 w-4 mr-2" style={{ color: 'var(--text-color)' }} />
            <span>{getFilterDisplayText()}</span>
          </div>
          <FiChevronDown
            className={`ml-2 h-4 w-4 transform transition-transform duration-150 ${showFilterDropdown ? 'rotate-180' : ''}`}
            style={{ color: 'var(--text-color)' }}
          />
        </button>

        {showFilterDropdown && (
          <div
            className="absolute right-0 mt-2 w-64 rounded-lg shadow-lg border z-20"
            style={{
              background: 'var(--surface-color)',
              borderColor: 'var(--border-color)',
            }}
          >
            <div className="max-h-96 overflow-y-auto py-1">
              {/* All Cameras option */}
              <button
                onClick={() => {
                  onFilterChange('All', 'All');
                  setShowFilterDropdown(false);
                }}
                className={`block w-full text-left px-4 py-2.5 text-sm rounded-md`}
                style={{
                  background:
                    locationFilter === 'All' && zoneFilter === 'All'
                      ? 'var(--hover-color)'
                      : 'var(--surface-color)',
                  color: 'var(--text-color)',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--hover-color)')}
                onMouseLeave={e => (e.currentTarget.style.background =
                  locationFilter === 'All' && zoneFilter === 'All'
                    ? 'var(--hover-color)'
                    : 'var(--surface-color)')}
              >
                All Cameras
              </button>

              {safeLocationsWithZones.length > 0 && (
                <div className="h-px my-1" style={{ background: 'var(--border-color)' }}></div>
              )}

              {/* Location and Zone options */}
              {safeLocationsWithZones.map((location) => (
                <div key={location.locationId || 'unknown'}>
                  {/* Location header - shows all cameras in this location */}
                  <button
                    onClick={() => {
                      onFilterChange(location.locationName || 'Unknown', 'All');
                      setShowFilterDropdown(false);
                    }}
                    className={`block w-full text-left px-4 py-2 text-sm font-medium rounded-md`}
                    style={{
                      background:
                        locationFilter === location.locationName && zoneFilter === 'All'
                          ? 'var(--hover-color)'
                          : 'var(--surface-color)',
                      color: 'var(--text-color)',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--hover-color)')}
                    onMouseLeave={e => (e.currentTarget.style.background =
                      locationFilter === location.locationName && zoneFilter === 'All'
                        ? 'var(--hover-color)'
                        : 'var(--surface-color)')}
                  >
                    {location.locationName || 'Unknown Location'}
                  </button>

                  {/* Zone options within this location - only show if zones exist */}
                  {Array.isArray(location.zones) &&
                    location.zones.length > 0 && (
                      <div className="pl-4">
                        {location.zones.map((zone) => (
                          <button
                            key={zone.id || 'unknown'}
                            onClick={() => {
                              onFilterChange(
                                location.locationName || 'Unknown',
                                zone.name || 'Unknown'
                              );
                              setShowFilterDropdown(false);
                            }}
                            className={`block w-full text-left px-4 py-2 text-sm rounded-md`}
                            style={{
                              background:
                                locationFilter === location.locationName && zoneFilter === zone.name
                                  ? 'var(--hover-color)'
                                  : 'var(--surface-color)',
                              color: 'var(--text-color)',
                            }}
                            onMouseEnter={e => (e.currentTarget.style.background = 'var(--hover-color)')}
                            onMouseLeave={e => (e.currentTarget.style.background =
                              locationFilter === location.locationName && zoneFilter === zone.name
                                ? 'var(--hover-color)'
                                : 'var(--surface-color)')}
                          >
                            {zone.name || 'Unknown Zone'}
                          </button>
                        ))}
                      </div>
                    )}

                  {/* Add separator between locations unless it's the last one */}
                  {location !==
                    safeLocationsWithZones[
                      safeLocationsWithZones.length - 1
                    ] && (
                    <div className="h-px my-1" style={{ background: 'var(--border-color)' }}></div>
                  )}
                </div>
              ))}

              {/* Show message if no locations or zones are available */}
              {safeLocationsWithZones.length === 0 && (
                <div className="px-4 py-2 text-sm" style={{ color: 'var(--text-color)' }}>
                  No locations found
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CameraFilters;
