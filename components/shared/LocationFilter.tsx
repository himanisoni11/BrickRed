import React, { useRef, useEffect, useState } from 'react';
import { MapPinIcon } from '@heroicons/react/24/outline';
import classNames from 'classnames';

const LocationFilter = ({
  selectedLocation,
  selectedZone,
  locations,
  onLocationChange,
}: {
  selectedLocation: string | null;
  selectedZone: string | null;
  locations: {
    id: string;
    name: string;
    zones: { id: string; name: string }[];
  }[];
  onLocationChange: (e: { target: { value: string } }) => void;
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={classNames(
          'p-2 rounded-md transition-colors duration-200',
          selectedLocation || selectedZone
            ? 'text-green-700 dark:text-green-400'
            : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
        )}
        title="Location Filter"
      >
        <MapPinIcon className="w-5 h-5" />
      </button>

      {open && (
        <div className="absolute top-12 right-0 z-50 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-h-80 overflow-y-auto">
          <div className="p-2">
            <button
              onClick={() => {
                onLocationChange({ target: { value: '' } } as any);
                setOpen(false);
              }}
              className={classNames(
                'block w-full text-left px-3 py-2 text-sm rounded-md transition-colors',
                !selectedLocation && !selectedZone
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              )}
            >
              All Locations
            </button>

            {locations.map((location) => (
              <div key={location.id}>
                <button
                  onClick={() => {
                    onLocationChange({ target: { value: location.id } } as any);
                    setOpen(false);
                  }}
                  className={classNames(
                    'block w-full text-left px-3 py-2 text-sm rounded-md transition-colors font-medium',
                    selectedLocation === location.id && !selectedZone
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                  )}
                >
                  {location.name} (All Zones)
                </button>

                {location.zones.map((zone) => (
                  <button
                    key={zone.id}
                    onClick={() => {
                      onLocationChange({ target: { value: zone.id } } as any);
                      setOpen(false);
                    }}
                    className={classNames(
                      'block w-full text-left px-6 py-2 text-sm rounded-md transition-colors',
                      selectedZone === zone.id
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                    )}
                  >
                    {zone.name}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LocationFilter;
