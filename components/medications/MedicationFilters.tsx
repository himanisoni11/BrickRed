
import React from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';

interface MedicationFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  typeFilter: string;
  onTypeFilterChange: (value: string) => void;
  onClearFilters: () => void;
  clearFiltersDisabled?: boolean;
  filtersDisabled?: boolean;
}

const MedicationFilters: React.FC<MedicationFiltersProps> = ({
  searchTerm,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  onClearFilters,
  clearFiltersDisabled = false,
  filtersDisabled = false,
}) => {
  const selectClassName = "px-3 pr-8 py-0 text-sm min-h-[2.5rem] max-h-[2.5rem] w-full bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md appearance-none leading-tight focus:outline-none";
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
            placeholder="Search medications"
            value={searchTerm}
            onChange={e => onSearchChange(e.target.value)}
            className="input border-0 input-xs h-full px-3 text-sm placeholder:font-poppins placeholder:text-sm placeholder:dark:text-textColor focus:border-0 active:border-0 focus:outline-none w-full dark:bg-surfaceColor dark:text-textColor"
            disabled={filtersDisabled}
          />
        </div>
        <div className="relative min-w-[200px]">
          <select
            value={typeFilter}
            onChange={e => onTypeFilterChange(e.target.value)}
            className={selectClassName}
            disabled={filtersDisabled}
          >
            <option value="">All Types</option>
            <option value="Vaccine">Vaccine</option>
            <option value="Antibiotic">Antibiotic</option>
            <option value="Parasite Control">Parasite Control</option>
            <option value="Anti-inflammatory">Anti-inflammatory</option>
            <option value="Pain Relief">Pain Relief</option>
            <option value="Vitamin/Mineral">Vitamin/Mineral</option>
            <option value="Other">Other</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
          </div>
        </div>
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

export default MedicationFilters;
