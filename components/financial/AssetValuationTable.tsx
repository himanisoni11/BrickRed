import React from 'react';
import { useAssetValuation, AssetValuationEntry } from '../../hooks/herdManagement/useAssetValuation';
import { Table } from 'components/shared/table/Table';
import ZoneGridPagination from 'components/shared/ZoneGridPagination';
import FinancialEmptyState from './FinancialEmptyState';
import { HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi2';

export default function AssetValuationTable({ teamSlug }: { teamSlug: string }) {
  const { entries = [], isLoading, isError, error, deleteEntry, meta, onPageChange, onLimitChange } = useAssetValuation(teamSlug);

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div className="text-red-500">Error: {error?.message || 'Unknown error'}</div>;

  const cols = [
    'Asset Type',
    'Value',
    'Source',
    'Date',
    'Actions'
  ];

  // Replace Unicode icons with react-icons
  const EditIcon = <HiOutlinePencil className="inline-block align-middle" />;
  const DeleteIcon = <HiOutlineTrash className="inline-block align-middle" />;

  const body = entries.map((entry: AssetValuationEntry) => ({
    id: entry.id,
    cells: [
      { text: entry.assetType },
      { text: String(entry.value) },
      { text: entry.source || '-' },
      { text: new Date(entry.date).toLocaleDateString() },
      {
        actions: [
          {
            text: 'Edit',
            icon: EditIcon,
            onClick: () => { /* setEditingId(entry.id); setForm(entry); */ }
          },
          {
            text: 'Delete',
            icon: DeleteIcon,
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
      <h2 className="font-semibold text-lg mb-2 text-headerColor">Asset Valuation</h2>
      <div className="overflow-x-auto overflow-y-auto flex-grow max-h-[calc(100vh-350px)]">
        <div className="border bg-surfaceColor border-borderColor rounded-2xl overflow-hidden">
          <div className="p-0">
            {entries.length > 0 ? (
              <Table
                cols={cols}
                body={body}
                showDropdown={false}
              />
            ) : (
              <FinancialEmptyState mode="ASSET_VALUATION" />
            )}
          </div>
        </div>
      </div>
      {/* Inline pagination and data count display */}
      {(meta && meta.total > 0) && (
        <div className="flex items-center justify-between w-full mt-4">
          <div className="text-sm text-textColor flex items-center">
            Showing {meta.offset + 1}-{Math.min(meta.offset + meta.limit, meta.total)} of {meta.total} entries
            <select
              value={meta.limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="ml-4 select select-xs bg-surfaceColor border border-borderColor text-textColor rounded-md"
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