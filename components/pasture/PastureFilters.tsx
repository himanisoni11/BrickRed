<<<<<<< HEAD
=======

>>>>>>> deployment-farm
import React from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';

interface PastureFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onClearFilters: () => void;
  clearFiltersDisabled?: boolean;
  filtersDisabled?: boolean;
<<<<<<< HEAD
  zoneOptions?: { id: string; name: string }[]; // <-- Add zone options prop
  selectedZoneId?: string; // <-- Add selected zone prop
  onZoneChange?: (zoneId: string) => void; // <-- Add zone change handler
=======
>>>>>>> deployment-farm
}

const PastureFilters: React.FC<PastureFiltersProps> = ({
  searchTerm,
  onSearchChange,
  onClearFilters,
  clearFiltersDisabled = false,
  filtersDisabled = false,
<<<<<<< HEAD
  zoneOptions = [],
  selectedZoneId = '',
  onZoneChange,
=======
>>>>>>> deployment-farm
}) => {
  return (
    <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-[20px] p-4">
      <div className="flex flex-wrap gap-3">
        <div
          className={
            `flex justify-center items-center h-10 rounded-md border border-borderColor flex-grow min-w-[200px] ` +
            (filtersDisabled
              ? 'bg-gray-100 dark:bg-gray-800'
              : 'bg-white dark:bg-surfaceColor')
          }
        >
          <MagnifyingGlassIcon className={
            `h-5 text-center ml-3 ` +
            (filtersDisabled ? 'text-gray-300 dark:text-gray-600' : 'text-gray-400 dark:text-textColor')
          } />
          <input
            type="search"
            placeholder="Search pastures"
            value={searchTerm}
            onChange={e => onSearchChange(e.target.value)}
            className="input border-0 input-xs h-full px-3 text-sm placeholder:font-poppins placeholder:text-sm placeholder:dark:text-textColor focus:border-0 active:border-0 focus:outline-none w-full dark:bg-surfaceColor dark:text-textColor"
            disabled={filtersDisabled}
          />
        </div>
<<<<<<< HEAD
        {/* Zone dropdown */}
        <select
          className="h-10 rounded-md border border-borderColor px-3 min-w-[150px] dark:bg-surfaceColor dark:text-textColor"
          value={selectedZoneId}
          onChange={e => onZoneChange && onZoneChange(e.target.value)}
          disabled={filtersDisabled}
        >
          <option value="">All Zones</option>
          {zoneOptions.map((zone) => (
            <option key={zone.id} value={zone.id}>
              {zone.name}
            </option>
          ))}
        </select>
=======
>>>>>>> deployment-farm
        <ButtonFromTheme
          size="md"
          outline
          onClick={onClearFilters}
          disabled={clearFiltersDisabled || filtersDisabled}
          className="h-10"
        >
          Clear Filters
        </ButtonFromTheme>
      </div>
    </div>
  );
};

export default PastureFilters;
