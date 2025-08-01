import React from 'react';
import { Table } from 'components/shared/table/Table';
import { ZoneGridPagination } from 'components/shared/ZoneGridPagination';
import EmptyPastureState from './EmptyPastureState';
import { MdOutlineDelete, MdOutlineModeEdit, MdOutlinePictureAsPdf } from 'react-icons/md';

interface Pasture {
  zoneName: string;
  id: string;
  name: string;
  acreage?: number; // This should be sizeAcres from backend
  sizeAcres?: number; // Add this field for compatibility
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
  downloadPasturePdf?: (id: string) => void;
  zoneId?: string; // <-- Add this prop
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
  downloadPasturePdf,
  zoneId, // <-- Add this prop
}) => {
  const cols = ['Name', 'Zone', 'Location', 'Acreage', 'Capacity', 'Actions'];

  // Filter pastures by zoneId if provided
  const filteredPastures = zoneId
    ? pastures.filter((pasture: any) => pasture.zoneId === zoneId)
    : pastures;

  const totalPages = Math.ceil(filteredPastures.length / recordsPerPage);

  const body = filteredPastures.map((pasture: Pasture) => ({
    id: pasture.id,
    cells: [
      { text: pasture.name || '-' },
      { text: pasture.zoneName || '-' },
      { text: pasture.location || '-' },
      // Fix: Use pasture.sizeAcres if present, else acreage
      { text: pasture.sizeAcres !== undefined
          ? `${pasture.sizeAcres} acres`
          : pasture.acreage !== undefined
            ? `${pasture.acreage} acres`
            : '-'
      },
      { text: pasture.maxCapacity ? `${pasture.currentCapacity || 0} / ${pasture.maxCapacity}` : '-' },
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
          },
          ...(downloadPasturePdf
            ? [{
                text: 'Download PDF',
                icon: <MdOutlinePictureAsPdf />,
                onClick: () => downloadPasturePdf(pasture.id)
              }]
            : [])
        ]
      }
    ]
  }));

  return (
    <div>
      <div className="overflow-x-auto overflow-y-auto flex-grow max-h-[calc(100vh-350px)]">
        <div className="bg-white dark:bg-surfaceColor rounded-[20px] overflow-hidden">
          <div className="p-0">
            {filteredPastures.length > 0 ? (
              <Table 
                cols={cols} 
                body={body}
                showDropdown={false}
              />
            ) : (
              <EmptyPastureState 
                onAddPasture={onAddPasture}
                hasFilters={hasFilters}
                zoneId={zoneId} // <-- Pass zoneId here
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
      
      {filteredPastures.length > 0 && (
        <div className="text-sm text-textColor mt-3">
          Showing {(currentPage - 1) * recordsPerPage + 1}-{Math.min(currentPage * recordsPerPage, filteredPastures.length)} of {filteredPastures.length} pastures
        </div>
      )}
    </div>
  );
};

export default PasturesTable;
