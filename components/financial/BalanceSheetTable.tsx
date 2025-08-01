import React, { useState } from 'react';
import { useBalanceSheet, BalanceSheetEntry } from 'hooks/herdManagement/useBalanceSheet';
import { Table } from 'components/shared/table/Table';
import ZoneGridPagination from 'components/shared/ZoneGridPagination';
import { FaEdit, FaTrash } from 'react-icons/fa';
import FinancialEmptyState from './FinancialEmptyState';

export default function BalanceSheetTable({ teamSlug }: { teamSlug: string }) {
  const {
    entries = [],
    isLoading,
    isError,
    error,
    createEntry,
    updateEntry,
    deleteEntry,
    meta,
    onPageChange,
    onLimitChange,
  } = useBalanceSheet(teamSlug);
  const [form, setForm] = useState<Partial<BalanceSheetEntry>>({});
  const [editingId, setEditingId] = useState<string | null>(null);

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div className="text-red-500">Error: {error?.message || 'Unknown error'}</div>;

  const cols = [
    'Type',
    'Name',
    'Value',
    'Description',
    'Date',
    'Actions'
  ];

  const body = entries.map((entry: BalanceSheetEntry) => ({
    id: entry.id,
    cells: [
      { text: entry.type },
      { text: entry.name },
      { text: entry.value.toString() },
      { text: entry.description || '-' },
      { text: new Date(entry.date).toLocaleDateString() },
      {
        actions: [
          {
            text: 'Edit',
            icon: <FaEdit />,
            onClick: () => { setEditingId(entry.id); setForm(entry); }
          },
          {
            text: 'Delete',
            icon: <FaTrash />,
            onClick: () => deleteEntry(entry.id),
            destructive: true
          }
        ]
      }
    ]
  }));

  const totalPages = meta ? Math.ceil(meta.total / meta.limit) : 0;
  const currentPage = meta ? Math.floor(meta.offset / meta.limit) + 1 : 1;

  return (
    <div>
      <h2 className="font-semibold text-lg mb-2 text-headerColor">Balance Sheet Entries</h2>
      <div className="overflow-x-auto overflow-y-auto flex-grow max-h-[calc(100vh-350px)]">
        <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-[20px] overflow-hidden">
          <div className="p-0">
            {entries.length > 0 ? (
              <Table
                cols={cols}
                body={body}
                showDropdown={false}
              />
            ) : (
              <FinancialEmptyState mode="BALANCE_SHEET" />
            )}
          </div>
        </div>
      </div>
      {/* Inline pagination and data count display */}
      {(meta && meta.total > 0) && (
        <div className="flex items-center justify-between w-full mt-4">
          <div className="text-sm text-textColor">
            Showing {meta.offset + 1}-{Math.min(meta.offset + meta.limit, meta.total)} of {meta.total} entries
            <select
              value={meta.limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="ml-4 select select-xs bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md"
            >
              <option value="5">5 per page</option>
              <option value="10">10 per page</option>
              <option value="20">20 per page</option>
              <option value="50">50 per page</option>
              <option value="100">100 per page</option>
            </select>
          </div>
          {totalPages > 1 && (
            <ZoneGridPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={onPageChange}
              primaryColor="#17355D"
            />
          )}
        </div>
      )}
    </div>
  );
}