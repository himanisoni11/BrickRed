import React from 'react';
import { Table } from 'components/shared/table/Table';
import { ZoneGridPagination } from 'components/warehouseMap/MapView';
import EmptyBreedingRecordState from './EmptyBreedingRecordState';
import { MdOutlineDelete, MdOutlineModeEdit } from 'react-icons/md';

interface BreedingRecord {
  id: string;
  cowId: string;
  sireId: string;
  breedingDate: string;
  breedingType: string;
  pregnancyCheckDate?: string;
  pregnancyStatus?: string;
  expectedCalvingDate?: string;
  calvingDate?: string;
  calfId?: string;
  notes?: string;
  cow?: {
    tagNumber: string;
    name?: string;
  };
  sire?: {
    tagNumber: string;
    name?: string;
  };
  calf?: {
    tagNumber: string;
    name?: string;
  };
}

interface BreedingRecordsTableProps {
  breedingRecords: BreedingRecord[];
  onEditBreedingRecord: (id: string) => void;
  onDeleteBreedingRecord: (id: string) => void;
  formatDate: (dateString: string) => string;
  totalRecords: number;
  currentPage: number;
  recordsPerPage: number;
  onPageChange: (page: number) => void;
  onAddBreedingRecord?: () => void;
  hasFilters?: boolean;
}

const BreedingRecordsTable: React.FC<BreedingRecordsTableProps> = ({
  breedingRecords,
  onEditBreedingRecord,
  onDeleteBreedingRecord,
  formatDate,
  totalRecords,
  currentPage,
  recordsPerPage,
  onPageChange,
  onAddBreedingRecord,
  hasFilters = false,
}) => {
  const cols = ['Dam', 'Sire', 'Breeding Date', 'Type', 'Pregnancy Status', 'Expected Calving', 'Calf', 'Actions'];

  const totalPages = Math.ceil(totalRecords / recordsPerPage);

  const body = breedingRecords.map((record: BreedingRecord) => ({
    id: record.id,
    cells: [
      { text: record.cow ? `${record.cow.tagNumber} ${record.cow.name ? `(${record.cow.name})` : ''}` : record.cowId },
      { text: record.sire ? `${record.sire.tagNumber} ${record.sire.name ? `(${record.sire.name})` : ''}` : record.sireId },
      { text: formatDate(record.breedingDate) },
      { text: record.breedingType },
      { text: record.pregnancyStatus || '-' },
      { text: record.expectedCalvingDate ? formatDate(record.expectedCalvingDate) : '-' },
      { text: record.calf ? `${record.calf.tagNumber} ${record.calf.name ? `(${record.calf.name})` : ''}` : (record.calfId || '-') },
      {
        actions: [
          {
            text: 'Edit',
            icon: <MdOutlineModeEdit />,
            onClick: () => onEditBreedingRecord(record.id)
          },
          {
            text: 'Delete',
            icon: <MdOutlineDelete />,
            onClick: () => {
              if (confirm('Are you sure you want to delete this breeding record?')) {
                onDeleteBreedingRecord(record.id);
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
            {breedingRecords.length > 0 ? (
              <Table 
                heading={<h2 className="text-md font-semibold leading-none tracking-tight font-montserrat mb-2">Breeding Records</h2>}
                cols={cols} 
                body={body}
                showDropdown={false}
              />
            ) : (
              <EmptyBreedingRecordState 
                onAddBreedingRecord={onAddBreedingRecord}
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
          Showing {(currentPage - 1) * recordsPerPage + 1}-{Math.min(currentPage * recordsPerPage, totalRecords)} of {totalRecords} breeding records
        </div>
      )}
    </div>
  );
};

export default BreedingRecordsTable;
