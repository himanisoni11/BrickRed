import React from 'react';
import { Table } from 'components/shared/table/Table';
import { ZoneGridPagination } from 'components/shared/ZoneGridPagination';
import EmptyMedicationState from './EmptyMedicationState';
import { MdOutlineDelete, MdOutlineModeEdit } from 'react-icons/md';

interface Medication {
  id: string;
  name: string;
  type: string;
  dosageForm: string;
  dosageInstructions: string;
  withdrawalPeriod?: string;
  supplier?: string;
  inventory?: number;
  purchaseDate?: string;
  expirationDate?: string;
  notes?: string;
}

interface MedicationsTableProps {
  medications: Medication[];
  onEditMedication: (id: string) => void;
  onDeleteMedication: (id: string) => void;
  formatDate: (dateString: string) => string;
  totalRecords: number;
  currentPage: number;
  recordsPerPage: number;
  onPageChange: (page: number) => void;
  onAddMedication?: () => void;
}

const MedicationsTable: React.FC<MedicationsTableProps> = ({
  medications,
  onEditMedication,
  onDeleteMedication,
  formatDate,
  totalRecords,
  currentPage,
  recordsPerPage,
  onPageChange,
  onAddMedication,
}) => {
  const cols = ['Name', 'Type', 'Dosage Form', 'Inventory', 'Expires', 'Actions'];

  const totalPages = Math.ceil(totalRecords / recordsPerPage);

  const body = medications.map((med: Medication) => ({
    id: med.id,
    cells: [
      { text: med.name },
      { text: med.type },
      { text: med.dosageForm },
      { text: med.inventory ? med.inventory.toString() : '-' },
      { text: med.expirationDate ? formatDate(med.expirationDate) : '-' },
      {
        actions: [
          {
            text: 'Edit',
            icon: <MdOutlineModeEdit />,
            onClick: () => onEditMedication(med.id)
          },
          {
            text: 'Delete',
            icon: <MdOutlineDelete />,
            onClick: () => {
              if (confirm('Are you sure you want to delete this medication?')) {
                onDeleteMedication(med.id);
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
        <div className="bg-white dark:bg-surfaceColor rounded-[20px] overflow-hidden">
          <div className="p-0">
            {medications.length > 0 ? (
              <Table 
                cols={cols} 
                body={body}
                showDropdown={false}
              />
            ) : (
              <EmptyMedicationState onAddMedication={onAddMedication} />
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
          Showing {(currentPage - 1) * recordsPerPage + 1}-{Math.min(currentPage * recordsPerPage, totalRecords)} of {totalRecords} medications
        </div>
      )}
    </div>
  );
};

export default MedicationsTable;
