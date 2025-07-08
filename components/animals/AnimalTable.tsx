import React from 'react';
import { Table } from 'components/shared/table/Table';
import { Animal } from 'hooks/herdManagement/useAnimals';
import { ZoneGridPagination } from 'components/warehouseMap/MapView';
import EmptyAnimalState from './EmptyAnimalState';
import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline';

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
  onPageChange: (page: number) => void;
  onSortChange: (columnName: string) => void;
  currentSort: string;
  currentOrder: 'asc' | 'desc';
  formatDate: (dateString: string) => string;
  onLimitChange: (limit: number) => void;
}

const AnimalTable: React.FC<AnimalTableProps> = ({
  animals,
  meta,
  onEditAnimal,
  onDeleteAnimal,
  onPageChange,
  onSortChange,
  currentSort,
  currentOrder,
  formatDate,
  onLimitChange,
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

  // Column fields for sorting
  const columnFields = {
    'Tag Number': 'tagNumber',
    'Name': 'name',
    'Sex': 'sex',
    'Date of Birth': 'dateOfBirth',
    'Status': 'status',
    'Breed': '', // These don't have direct sort fields
    'Herd': '',
    'Actions': ''
  };

  const totalPages = meta ? Math.ceil(meta.total / meta.limit) : 0;
  const currentPage = meta ? Math.floor(meta.offset / meta.limit) + 1 : 1;

  // Custom table header with sort indicators
  const tableHeading = (
    <div className="w-full">
      <h2 className="text-md font-semibold leading-none tracking-tight font-montserrat mb-2">Animals</h2>
      <div className="flex flex-wrap items-center text-xs">
        {cols.map((col, index) => {
          // Skip Actions column for sorting
          if (col === 'Actions' || !columnFields[col as keyof typeof columnFields]) return null;
          
          const field = columnFields[col as keyof typeof columnFields];
          const isCurrentSort = currentSort === field;
          
          return (
            <div 
              key={index}
              onClick={() => onSortChange(col)}
              className="mr-4 mb-2 cursor-pointer flex items-center hover:text-hoverTextColor transition-colors duration-200"
            >
              <span className={isCurrentSort ? 'font-semibold' : ''}>{col}</span>
              {isCurrentSort && (
                <span className="ml-1">
                  {currentOrder === 'desc' ? '▼' : '▲'}
                </span>
              )}
            </div>
          );
        })}
        <div className="text-xs text-disabledTextColor ml-auto">
          Click on column names to sort
        </div>
      </div>
    </div>
  );

  // Table body with enhanced display
  const body = animals.map((animal: Animal) => ({
    id: animal.id,
    cells: [
      { text: animal.tagNumber },
      { text: animal.name || '-' },
      { text: animal.sex || '-' },
      { text: formatDate(animal.dateOfBirth) },
      { text: animal.status || 'Active' },
      { text: animal.breed?.name || animal.breedId || '-' },
      { text: animal.herd?.name || animal.herdId || '-' },
      {
        actions: [
          {
            text: 'Edit',
            icon: <PencilIcon className="h-4 w-4" />,
            onClick: () => onEditAnimal(animal.id)
          },
          {
            text: 'Delete',
            icon: <TrashIcon className="h-4 w-4" />,
            onClick: () => {
              if (confirm('Are you sure you want to delete this animal?')) {
                onDeleteAnimal(animal.id);
              }
            },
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
          <div className="p-4">
            {animals.length > 0 ? (
              <Table 
                heading={tableHeading} 
                cols={cols} 
                body={body} 
                onPageChange={onPageChange}
                totalPages={totalPages}
                currentPage={currentPage}
                showDropdown={false}
              />
            ) : (
              <>
                {tableHeading}
                <EmptyAnimalState />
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
