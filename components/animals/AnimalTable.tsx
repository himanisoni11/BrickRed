import React from 'react';
import { Table } from 'components/shared/table/Table';
import { Animal } from 'hooks/herdManagement/useAnimals';
import { ZoneGridPagination } from 'components/warehouseMap/MapView';
import EmptyAnimalState from './EmptyAnimalState';
import { PencilIcon, TrashIcon, ClockIcon } from '@heroicons/react/24/outline';
import { InformationCircleIcon } from '@heroicons/react/24/outline';

interface AnimalTableProps {
  animals: Animal[];
  meta?: {
    total: number;
    limit: number;
    offset: number;
    sort: string;
    order: string;
  };
  onEditAnimal: (id: string) => void;
  onDeleteAnimal: (id: string) => void;
  onViewTimeline: (id: string) => void;
  onPageChange: (page: number) => void;
  formatDate: (dateString: string) => string;
  onLimitChange: (limit: number) => void;
  onAddAnimal?: () => void;
  primaryColor?: string;
  hasActiveFilters?: boolean;
}

const AnimalTable: React.FC<AnimalTableProps> = ({
  animals,
  meta,
  onEditAnimal,
  onDeleteAnimal,
  onViewTimeline,
  onPageChange,
  formatDate,
  onLimitChange,
  onAddAnimal,
  primaryColor,
  hasActiveFilters = false,
}) => {
  const cols = [
    'Tag Number', 
    'Name', 
    'Sex', 
    'Date of Birth', 
    'Status', 
    'Breed',
    'Herd',
    'Actions'
  ];

  const totalPages = meta ? Math.ceil(meta.total / meta.limit) : 0;
  const currentPage = meta ? Math.floor(meta.offset / meta.limit) + 1 : 1;

  // Simple table heading without sort indicators
  const tableHeading = (
    <div className="w-full">
      <h2 className="text-md font-semibold leading-none tracking-tight font-montserrat mb-2">Animals</h2>
      
      {/* Timeline info message - subtle yet visible indicator */}
      <div className="flex items-center text-sm text-primary-600 dark:text-primary-400 mb-3 bg-primary-50 dark:bg-primary-900/20 p-2 rounded">
        <InformationCircleIcon className="h-5 w-5 mr-2 flex-shrink-0" />
        <span>Click on the animal name to view timeline</span>
      </div>
    </div>
  );

  const renderRow = (animal: Animal) => {
    return (
      <tr key={animal.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
        <td className="whitespace-nowrap px-4 py-2 text-sm text-textColor">
          {animal.tagNumber}
        </td>
        <td className="whitespace-nowrap px-4 py-2 text-sm font-medium cursor-pointer text-primary hover:text-primary-700 hover:underline transition-colors duration-200" 
            onClick={() => onViewTimeline(animal.id)}>
          {animal.name || '-'}
        </td>
        <td className="whitespace-nowrap px-4 py-2 text-sm text-textColor">
          {animal.sex || '-'}
        </td>
        <td className="whitespace-nowrap px-4 py-2 text-sm text-textColor">
          {formatDate(animal.dateOfBirth)}
        </td>
        <td className="whitespace-nowrap px-4 py-2 text-sm text-textColor">
          {animal.status || 'Active'}
        </td>
        <td className="whitespace-nowrap px-4 py-2 text-sm text-textColor">
          {animal.breed?.name || animal.breedId || '-'}
        </td>
        <td className="whitespace-nowrap px-4 py-2 text-sm text-textColor">
          {animal.herd?.name || animal.herdId || '-'}
        </td>
        <td className="whitespace-nowrap px-4 py-2 text-sm text-left space-x-2">
          <button
            onClick={() => onViewTimeline(animal.id)}
            className="btn btn-ghost btn-xs text-indigo-600"
            title="View Timeline"
          >
            <ClockIcon className="h-4 w-4" />
          </button>
          <button
            onClick={() => onEditAnimal(animal.id)}
            className="btn btn-ghost btn-xs text-blue-600"
            title="Edit"
          >
            <PencilIcon className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDeleteAnimal(animal.id)}
            className="btn btn-ghost btn-xs text-red-600"
            title="Delete"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </td>
      </tr>
    );
  };

  return (
    <div>
      <div className="overflow-x-auto overflow-y-auto flex-grow max-h-[calc(100vh-350px)]">
        <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-[20px] overflow-hidden">
          <div className="p-4">
            {animals.length > 0 ? (
              <div>
                {tableHeading}
                <div className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                      <tr>
                        {cols.map((col) => (
                          <th
                            key={col}
                            scope="col"
                            className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                      {animals.map(renderRow)}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <>
                {tableHeading}
                <EmptyAnimalState onAddAnimal={onAddAnimal} primaryColor={primaryColor} hasFilters={hasActiveFilters} />
              </>
            )}
          </div>
        </div>
      </div>
      
      {/* Pagination display with ZoneGridPagination */}
      {totalPages > 1 && (
        <div className="flex justify-end w-full mt-4">
          <ZoneGridPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
            primaryColor="#17355D"
          />
        </div>
      )}
      
      {/* Data count display */}
      {meta && meta.total > 0 && (
        <div className="text-sm text-textColor mt-3">
          Showing {meta.offset + 1}-{Math.min(meta.offset + meta.limit, meta.total)} of {meta.total} animals
          <select
            value={meta.limit}
            onChange={(e) => onLimitChange(parseInt(e.target.value))}
            className="ml-4 select select-xs bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md"
          >
            <option value="10">10 per page</option>
            <option value="20">20 per page</option>
            <option value="50">50 per page</option>
            <option value="100">100 per page</option>
          </select>
        </div>
      )}
    </div>
  );
};

export default AnimalTable;
