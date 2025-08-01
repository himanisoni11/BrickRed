import React from 'react';
import { Table } from 'components/shared/table/Table';
import { Animal } from 'hooks/herdManagement/useAnimals';
import { ZoneGridPagination } from 'components/shared/ZoneGridPagination';
import EmptyAnimalState from './EmptyAnimalState';
import { PencilIcon, TrashIcon, ClockIcon } from '@heroicons/react/24/outline';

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
  animalType?: 'calf' | 'stocker' | 'general';
}

const AnimalTable: React.FC<AnimalTableProps & { filtersDisabled?: boolean }> = ({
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
  filtersDisabled = false,
<<<<<<< HEAD
  animalType = 'general',
=======
>>>>>>> deployment-farm
}) => {
  const cols = [
    'Tag Number', 
    'Name', 
    'Sex', 
    'Date of Birth', 
    'Status', 
    'Classification',
    'Breed',
    'Herd',
    'Actions'
  ];

  const totalPages = meta ? Math.ceil(meta.total / meta.limit) : 0;
  const currentPage = meta ? Math.floor(meta.offset / meta.limit) + 1 : 1;

  // Prepare table body for Table component
  const body = animals.map((animal: Animal) => ({
    id: animal.id,
    cells: [
      { text: animal.tagNumber },
      { 
        text: animal.name || '-', 
        onClick: () => onViewTimeline(animal.id),
        className: "font-medium cursor-pointer text-primary hover:text-primary-700 hover:underline transition-colors duration-200"
      },
      { text: animal.sex || '-' },
      { text: formatDate(animal.dateOfBirth) },
      { text: animal.status || 'Active' },
<<<<<<< HEAD
      { text: animal.classification ? animal.classification.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) : 'Animal' },
      { text: animal.breed?.name || '-' },
      { text: animal.herd?.name || '-' },
=======
      { text: animal.breed?.name || animal.breedId || '-' },
      { text: animal.herd?.name || animal.herdId || '-' },
>>>>>>> deployment-farm
      {
        actions: [
          {
            text: 'View Timeline',
            icon: <ClockIcon className="h-4 w-4" />,
            onClick: () => onViewTimeline(animal.id)
          },
          {
            text: 'Edit',
            icon: <PencilIcon className="h-4 w-4" />,
            onClick: () => onEditAnimal(animal.id)
          },
          {
            text: 'Delete',
            icon: <TrashIcon className="h-4 w-4" />,
            onClick: () => onDeleteAnimal(animal.id),
            destructive: true
          }
        ]
      }
    ]
  }));

  return (
    <div>
      <div className="overflow-x-auto overflow-y-auto flex-grow max-h-[calc(100vh-350px)]">
        <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-[20px] overflow-hidden">
          <div className="p-0">
            {animals.length > 0 ? (
              <Table 
                cols={cols}
                body={body}
                showDropdown={false}
              />
            ) : (
<<<<<<< HEAD
              <EmptyAnimalState 
                onAddAnimal={onAddAnimal} 
                primaryColor={primaryColor} 
                hasFilters={hasActiveFilters} 
                animalType={animalType}
              />
=======
              <EmptyAnimalState onAddAnimal={onAddAnimal} primaryColor={primaryColor} hasFilters={hasActiveFilters} />
>>>>>>> deployment-farm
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