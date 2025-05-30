import React from 'react';
import useLocations from 'hooks/useLocationHooks';

interface LocationSelectorProps {
  selectedLocation: string | null;
  onLocationChange: (locationId: string | null) => void;
  teamSlug: string;
}

export const LocationSelector: React.FC<LocationSelectorProps> = ({
  selectedLocation,
  onLocationChange,
  teamSlug,
}) => {
  // Fetch locations for the team
  const { locations, isLoading, isError } = useLocations(teamSlug);
  
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="location-selector" className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
        Select Location:
      </label>
      <div className="flex flex-1">
        <select
          id="location-selector"
          value={selectedLocation || ''}
          onChange={(e) => onLocationChange(e.target.value || null)}
          className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md bg-backgroundColor text-textColor dark:bg-backgroundColor dark:text-textColor dark:border-borderColor text-ellipsis"
          disabled={isLoading}
          style={{ textOverflow: 'ellipsis' }}
        >
          <option value="">All Locations</option>
          {locations?.map((location) => (
            <option key={location.id} value={location.id} title={location.name}>
              {location.name}
            </option>
          ))}
        </select>
      </div>
      {isError && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
          Error loading locations
        </p>
      )}
    </div>
  );
};

export default LocationSelector;
