import React from 'react';
import { Table } from 'components/shared/table/Table';
import { ZoneGridPagination } from 'components/warehouseMap/MapView';
import EmptyPastureState from './EmptyPastureState';
import { MdOutlineDelete, MdOutlineModeEdit } from 'react-icons/md';

interface Pasture {
  id: string;
  name: string;
  description?: string;
  acreage?: number;
  location?: string;
  currentCapacity?: number;
  maxCapacity?: number;
  notes?: string;
}

interface PasturesTableProps {
  pastures: Pasture[];
  onEditPasture: (id: string) => void;
  onDeletePasture: (id: string) => void;
  totalRecords: number;
  currentPage: number;
  recordsPerPage: number;
  onPageChange: (page: number) => void;
  onAddPasture?: () => void;
  hasFilters?: boolean;
}

const PasturesTable: React.FC<PasturesTableProps> = ({
  pastures,
  onEditPasture,
  onDeletePasture,
  totalRecords,
  currentPage,
  recordsPerPage,
  onPageChange,
  onAddPasture,
  hasFilters = false,
}) => {
  const cols = ['Name', 'Location', 'Acreage', 'Capacity', 'Description', 'Actions'];

  const totalPages = Math.ceil(totalRecords / recordsPerPage);

  const body = pastures.map((pasture: Pasture) => ({
    id: pasture.id,
    cells: [
      { text: pasture.name },
      { text: pasture.location || '-' },
      { text: pasture.acreage ? `${pasture.acreage} acres` : '-' },
      { text: pasture.maxCapacity ? `${pasture.currentCapacity || 0} / ${pasture.maxCapacity}` : '-' },
      { text: pasture.description && pasture.description.length > 30 ? `${pasture.description.substring(0, 30)}...` : (pasture.description || '-') },
      {
        actions: [
          {
            text: 'Edit',
            icon: <MdOutlineModeEdit />,
            onClick: () => onEditPasture(pasture.id)
          },
          {
            text: 'Delete',
            icon: <MdOutlineDelete />,
            onClick: () => {
              if (confirm('Are you sure you want to delete this pasture?')) {
                onDeletePasture(pasture.id);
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
            {pastures.length > 0 ? (
              <Table 
                heading={<h2 className="text-md font-semibold leading-none tracking-tight font-montserrat mb-2">Pastures</h2>}
                cols={cols} 
                body={body}
                showDropdown={false}
              />
            ) : (
              <EmptyPastureState 
                onAddPasture={onAddPasture}
                hasFilters={hasFilters}
              />
            )}
          </div>
        </div>
      </div>
      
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
      
      {totalRecords > 0 && (
        <div className="text-sm text-textColor mt-3">
          Showing {(currentPage - 1) * recordsPerPage + 1}-{Math.min(currentPage * recordsPerPage, totalRecords)} of {totalRecords} pastures
        </div>
      )}
    </div>
  );
};

export default PasturesTable;
