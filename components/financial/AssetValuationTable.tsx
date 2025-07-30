import React, { useState } from 'react';
import { useAssetValuation, AssetValuationEntry } from '../../hooks/herdManagement/useAssetValuation';
import { Table } from 'components/shared/table/Table';
import ZoneGridPagination from 'components/shared/ZoneGridPagination';

export default function AssetValuationTable({ teamSlug }: { teamSlug: string }) {
  const { entries = [], isLoading, isError, error, createEntry, updateEntry, deleteEntry, meta, onPageChange, onLimitChange } = useAssetValuation(teamSlug);
  const [form, setForm] = useState<Partial<AssetValuationEntry>>({});
  const [editingId, setEditingId] = useState<string | null>(null);

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div className="text-red-500">Error: {error?.message || 'Unknown error'}</div>;

  const cols = [
    'Asset Type',
    'Value',
    'Source',
    'Date',
    'Actions'
  ];

  // You can use any icon, here are simple Unicode icons as placeholders
  const EditIcon = <span role="img" aria-label="edit">✏️</span>;
  const DeleteIcon = <span role="img" aria-label="delete">🗑️</span>;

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
            onClick: () => { setEditingId(entry.id); setForm(entry); }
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await updateEntry(editingId, form);
      setEditingId(null);
    } else {
      await createEntry(form);
    }
    setForm({});
  };

  const totalPages = meta ? Math.ceil(meta.total / meta.limit) : 0;
  const currentPage = meta ? Math.floor(meta.offset / meta.limit) + 1 : 1;

  return (
    <div>
      <h2 className="font-semibold text-lg mb-2">Asset Valuation</h2>
      <form className="flex gap-2 mb-4" onSubmit={handleSubmit}>
        <input
          required
          type="text"
          placeholder="Asset Type"
          value={form.assetType || ''}
          onChange={e => setForm(f => ({ ...f, assetType: e.target.value }))}
        />
        <input
          required
          type="number"
          placeholder="Value"
          value={form.value !== undefined ? form.value : ''}
          onChange={e => setForm(f => ({ ...f, value: Number(e.target.value) }))}
        />
        <input
          type="text"
          placeholder="Source (e.g., USDA, Manual)"
          value={form.source || ''}
          onChange={e => setForm(f => ({ ...f, source: e.target.value }))}
        />
        <button type="submit" className="btn btn-primary">
          {editingId ? 'Update' : 'Add'}
        </button>
        {editingId && (
          <button type="button" className="btn btn-secondary" onClick={() => { setEditingId(null); setForm({}); }}>
            Cancel
          </button>
        )}
      </form>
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
              <div className="p-4 text-center text-gray-500">No asset valuations found.</div>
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
      {meta && meta.total > 0 && (
        <div className="text-sm text-textColor mt-3">
          Showing {meta.offset + 1}-{Math.min(meta.offset + meta.limit, meta.total)} of {meta.total} entries
          <select
            value={meta.limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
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
}
