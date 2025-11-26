import React from 'react';
import { Table } from '@saas-monorepo/ui';
import { ZoneGridPagination } from '@saas-monorepo/ui';
import EmptyHealthRecordState from './EmptyHealthRecordState';
import { MdOutlineDelete, MdOutlineModeEdit } from 'react-icons/md';

interface HealthRecord {
  id: string;
  animalId: string;
  date: string;
  recordType: string;
  description: string;
  treatmentGiven?: string;
  medication?: string;
  dosage?: string;
  performedBy?: string;
  outcome?: string;
  followUpDate?: string;
  notes?: string;
  animal?: {
    tagNumber: string;
    name?: string;
  };
}

interface HealthRecordsTableProps {
  healthRecords: HealthRecord[];
  onEditHealthRecord: (id: string) => void;
  onDeleteHealthRecord: (id: string) => void;
  formatDate: (dateString: string) => string;
  totalRecords: number;
  currentPage: number;
  recordsPerPage: number;
  onPageChange: (page: number) => void;
  onAddHealthRecord?: () => void;
  hasFilters?: boolean;
}

const HealthRecordsTable: React.FC<HealthRecordsTableProps> = ({
  healthRecords,
  onEditHealthRecord,
  onDeleteHealthRecord,
  formatDate,
  totalRecords,
  currentPage,
  recordsPerPage,
  onPageChange,
  onAddHealthRecord,
  hasFilters = false,
}) => {
  const cols = [
    'Animal',
    'Date',
    'Type',
    'Description',
    'Treatment',
    'Outcome',
    'Follow-up',
    'Actions',
  ];

  const totalPages = Math.ceil(totalRecords / recordsPerPage);

  const body = healthRecords.map((record: HealthRecord) => ({
    id: record.id,
    cells: [
      {
        text: record.animal
          ? `${record.animal.tagNumber} ${record.animal.name ? `(${record.animal.name})` : ''}`
          : record.animalId,
      },
      { text: formatDate(record.date) },
      { text: record.recordType },
      {
        text:
          record.description.length > 30
            ? `${record.description.substring(0, 30)}...`
            : record.description,
      },
      { text: record.treatmentGiven || '-' },
      { text: record.outcome || '-' },
      { text: record.followUpDate ? formatDate(record.followUpDate) : '-' },
      {
        actions: [
          {
            text: 'Edit',
            icon: <MdOutlineModeEdit />,
            onClick: () => onEditHealthRecord(record.id),
          },
          {
            text: 'Delete',
            icon: <MdOutlineDelete />,
            onClick: () => {
              if (
                confirm('Are you sure you want to delete this health record?')
              ) {
                onDeleteHealthRecord(record.id);
              }
            },
            destructive: true,
          },
        ],
      },
    ],
  }));

  return (
    <div>
      <div className="overflow-x-auto overflow-y-auto flex-grow max-h-[calc(100vh-350px)]">
        <div className="bg-white dark:bg-surfaceColor rounded-[20px] overflow-hidden">
          <div className="p-0">
            {healthRecords.length > 0 ? (
              <Table cols={cols} body={body} showDropdown={false} />
            ) : (
              <EmptyHealthRecordState
                onAddHealthRecord={onAddHealthRecord}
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
          Showing {(currentPage - 1) * recordsPerPage + 1}-
          {Math.min(currentPage * recordsPerPage, totalRecords)} of{' '}
          {totalRecords} health records
        </div>
      )}
    </div>
  );
};

export default HealthRecordsTable;
