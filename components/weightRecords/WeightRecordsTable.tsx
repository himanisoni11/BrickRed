import React from 'react';
import { Table } from 'components/shared/table/Table';
import { ZoneGridPagination } from 'components/warehouseMap/MapView';
import EmptyWeightRecordState from './EmptyWeightRecordState';
import { MdOutlineDelete, MdOutlineModeEdit } from 'react-icons/md';

interface WeightRecord {
  id: string;
  animalId: string;
  recordDate: string;
  weightLbs: number;
  notes?: string;
  animal?: {
    tagNumber: string;
    name?: string;
  };
}

interface WeightRecordsTableProps {
  weightRecords: WeightRecord[];
  onEditWeightRecord: (id: string) => void;
  onDeleteWeightRecord: (id: string) => void;
  formatDate: (dateString: string) => string;
  totalRecords: number;
  currentPage: number;
  recordsPerPage: number;
  onPageChange: (page: number) => void;
  onAddWeightRecord?: () => void;
  hasFilters?: boolean;
}

const WeightRecordsTable: React.FC<WeightRecordsTableProps> = ({
  weightRecords,
  onEditWeightRecord,
  onDeleteWeightRecord,
  formatDate,
  totalRecords,
  currentPage,
  recordsPerPage,
  onPageChange,
  onAddWeightRecord,
  hasFilters = false,
}) => {
  const cols = ['Animal', 'Date', 'Weight (lbs)', 'Notes', 'Actions'];

  const totalPages = Math.ceil(totalRecords / recordsPerPage);

  const body = weightRecords.map((record: WeightRecord) => ({
    id: record.id,
    cells: [
      { text: record.animal ? `${record.animal.tagNumber} ${record.animal.name ? `(${record.animal.name})` : ''}` : record.animalId },
      { text: formatDate(record.recordDate) },
      { text: record.weightLbs.toString() },
      { text: record.notes || '-' },
      {
        actions: [
          {
            text: 'Edit',
            icon: <MdOutlineModeEdit />,
            onClick: () => onEditWeightRecord(record.id)
          },
          {
            text: 'Delete',
            icon: <MdOutlineDelete />,
            onClick: () => {
              if (confirm('Are you sure you want to delete this weight record?')) {
                onDeleteWeightRecord(record.id);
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
            {weightRecords.length > 0 ? (
              <Table 
                heading={<h2 className="text-md font-semibold leading-none tracking-tight font-montserrat mb-2">Weight Records</h2>}
                cols={cols} 
                body={body}
                showDropdown={false}
              />
            ) : (
              <EmptyWeightRecordState 
                onAddWeightRecord={onAddWeightRecord}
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
          Showing {(currentPage - 1) * recordsPerPage + 1}-{Math.min(currentPage * recordsPerPage, totalRecords)} of {totalRecords} weight records
        </div>
      )}
    </div>
  );
};

export default WeightRecordsTable;
