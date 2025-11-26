import React from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { ButtonFromTheme } from '@saas-monorepo/ui';

interface BreedingRecordFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  damFilter: string;
  onDamFilterChange: (value: string) => void;
  sireFilter: string;
  onSireFilterChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  femaleAnimals: Array<{ id: string; tagNumber: string; name?: string }>;
  maleAnimals: Array<{ id: string; tagNumber: string; name?: string }>;
  onClearFilters: () => void;
  clearFiltersDisabled?: boolean;
  filtersDisabled?: boolean;
}

const BreedingRecordFilters: React.FC<BreedingRecordFiltersProps> = ({
  searchTerm,
  onSearchChange,
  damFilter,
  onDamFilterChange,
  sireFilter,
  onSireFilterChange,
  statusFilter,
  onStatusFilterChange,
  femaleAnimals,
  maleAnimals,
  onClearFilters,
  clearFiltersDisabled = false,
  filtersDisabled = false,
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
          <MagnifyingGlassIcon
            className={
              `h-5 text-center ml-3 ` +
              (filtersDisabled
                ? 'text-gray-300 dark:text-gray-600'
                : 'text-gray-400 dark:text-textColor')
            }
          />
          <input
            type="search"
            placeholder="Search breeding records"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="input border-0 input-xs h-full px-3 text-sm placeholder:font-poppins placeholder:text-sm placeholder:dark:text-textColor focus:border-0 active:border-0 focus:outline-none w-full dark:bg-surfaceColor dark:text-textColor"
            disabled={filtersDisabled}
          />
        </div>
        <div className="relative min-w-[200px]">
          <select
            value={damFilter}
            onChange={(e) => onDamFilterChange(e.target.value)}
            className="px-3 pr-8 py-0 text-sm min-h-[2.5rem] max-h-[2.5rem] w-full bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md appearance-none leading-tight focus:outline-none"
            disabled={filtersDisabled}
          >
            <option value="">All Dams</option>
            {femaleAnimals.map((animal) => (
              <option key={animal.id} value={animal.id}>
                {animal.tagNumber} {animal.name ? `(${animal.name})` : ''}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
            <svg
              className="fill-current h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
            >
              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
            </svg>
          </div>
        </div>
        <div className="relative min-w-[200px]">
          <select
            value={sireFilter}
            onChange={(e) => onSireFilterChange(e.target.value)}
            className="px-3 pr-8 py-0 text-sm min-h-[2.5rem] max-h-[2.5rem] w-full bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md appearance-none leading-tight focus:outline-none"
            disabled={filtersDisabled}
          >
            <option value="">All Sires</option>
            {maleAnimals.map((animal) => (
              <option key={animal.id} value={animal.id}>
                {animal.tagNumber} {animal.name ? `(${animal.name})` : ''}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
            <svg
              className="fill-current h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
            >
              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
            </svg>
          </div>
        </div>
        <div className="relative min-w-[150px]">
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="px-3 pr-8 py-0 text-sm min-h-[2.5rem] max-h-[2.5rem] w-full bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md appearance-none leading-tight focus:outline-none"
            disabled={filtersDisabled}
          >
            <option value="">All Statuses</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Open">Open (Not Pregnant)</option>
            <option value="Suspected">Suspected</option>
            <option value="Recheck">Needs Recheck</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
            <svg
              className="fill-current h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
            >
              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
            </svg>
          </div>
        </div>
        <ButtonFromTheme
          size="md"
          outline
          onClick={onClearFilters}
          className="h-10"
          disabled={clearFiltersDisabled || filtersDisabled}
        >
          Clear Filters
        </ButtonFromTheme>
      </div>
    </div>
  );
};

export default BreedingRecordFilters;
