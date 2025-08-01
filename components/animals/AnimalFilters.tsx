import React from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';

interface AnimalFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  sexFilter: string;
  onSexFilterChange: (value: string) => void;
  breedFilter: string;
  onBreedFilterChange: (value: string) => void;
  herdFilter: string;
  onHerdFilterChange: (value: string) => void;
  classificationFilter: string;
  onClassificationFilterChange: (value: string) => void;
  onClearFilters: () => void;
  clearFiltersDisabled?: boolean;
  filtersDisabled?: boolean;
  breeds: any[];
  herds: any[];
  breedsLoading: boolean;
  herdsLoading: boolean;
}

const AnimalFilters: React.FC<AnimalFiltersProps> = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  sexFilter,
  onSexFilterChange,
  breedFilter,
  onBreedFilterChange,
  herdFilter,
  onHerdFilterChange,
  classificationFilter,
  onClassificationFilterChange,
  onClearFilters,
  clearFiltersDisabled = false,
  filtersDisabled = false,
  breeds,
  herds,
  breedsLoading,
  herdsLoading,
}) => {
  const selectClassName = "px-3 pr-8 py-0 text-sm min-h-[2.5rem] max-h-[2.5rem] w-full bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md appearance-none leading-tight focus:outline-none";
  
  return (
    <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-[20px] p-3">
      <div className="flex flex-wrap gap-2">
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
            placeholder="Search animals by tag number or name..."
            value={searchTerm}
            onChange={e => onSearchChange(e.target.value)}
            className="input border-0 input-xs h-full px-3 text-sm placeholder:font-poppins placeholder:text-sm placeholder:dark:text-textColor focus:border-0 active:border-0 focus:outline-none w-full dark:bg-surfaceColor dark:text-textColor"
            disabled={filtersDisabled}
          />
        </div>
        
        <div className="relative min-w-[120px]">
          <select
            value={statusFilter}
            onChange={e => onStatusFilterChange(e.target.value)}
            className={selectClassName}
            disabled={filtersDisabled}
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Sold">Sold</option>
            <option value="Deceased">Deceased</option>
            <option value="Cull">Cull</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
          </div>
        </div>
        
        <div className="relative min-w-[100px]">
          <select
            value={sexFilter}
            onChange={e => onSexFilterChange(e.target.value)}
            className={selectClassName}
            disabled={filtersDisabled}
          >
            <option value="">All Sexes</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
          </div>
        </div>
        
        <div className="relative min-w-[120px]">
          <select
            value={breedFilter}
            onChange={e => onBreedFilterChange(e.target.value)}
            className={selectClassName}
            disabled={filtersDisabled}
          >
            <option value="">All Breeds</option>
            {!breedsLoading && breeds?.map(breed => (
              <option key={breed.id} value={breed.id}>{breed.name}</option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
          </div>
        </div>
        
        <div className="relative min-w-[120px]">
          <select
            value={herdFilter}
            onChange={e => onHerdFilterChange(e.target.value)}
            className={selectClassName}
            disabled={filtersDisabled}
          >
            <option value="">All Herds</option>
            {!herdsLoading && herds?.map(herd => (
              <option key={herd.id} value={herd.id}>{herd.name}</option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
          </div>
        </div>
        
        <div className="relative min-w-[140px]">
          <select
            value={classificationFilter}
            onChange={e => onClassificationFilterChange(e.target.value)}
            className={selectClassName}
            disabled={filtersDisabled}
          >
            <option value="">All Classifications</option>
            <option value="UNCLASSIFIED">Animal (No Classification)</option>
            <option value="CALF">Calf</option>
            <option value="STOCKER">Stocker</option>
            <option value="FEEDER">Feeder</option>
            <option value="OTHER">Other</option>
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
<<<<<<< HEAD
          className={`h-10 ${(clearFiltersDisabled || filtersDisabled) ? 'opacity-50 hover:opacity-50 cursor-not-allowed' : ''}`}
=======
          className="h-10"
>>>>>>> deployment-farm
        >
          Clear Filters
        </ButtonFromTheme>
      </div>
    </div>
  );
};

export default AnimalFilters;
