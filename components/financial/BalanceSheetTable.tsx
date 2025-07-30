import React, { useState } from 'react';
import { useBalanceSheet, BalanceSheetEntry } from 'hooks/herdManagement/useBalanceSheet';
import { Table } from 'components/shared/table/Table';
import ZoneGridPagination from 'components/shared/ZoneGridPagination';
import { FaEdit, FaTrash } from 'react-icons/fa';

export default function BalanceSheetTable({ teamSlug }: { teamSlug: string }) {
  const { entries = [], isLoading, isError, error, createEntry, updateEntry, deleteEntry, meta, onPageChange, onLimitChange } = useBalanceSheet(teamSlug);
  const [form, setForm] = useState<Partial<BalanceSheetEntry>>({});
  const [editingId, setEditingId] = useState<string | null>(null);

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div className="text-red-500">Error: {error?.message || 'Unknown error'}</div>;

  // Table columns
  const cols = [
    'Type',
    'Name',
    'Value',
    'Description',
    'Date',
    'Actions'
  ];

  // Table body
  // Example icons (replace with your actual icon components)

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

  // Pagination logic (if meta provided)
  const totalPages = meta ? Math.ceil(meta.total / meta.limit) : 0;
  const currentPage = meta ? Math.floor(meta.offset / meta.limit) + 1 : 1;

  return (
    <div>
      <h2 className="font-semibold text-lg mb-2">Balance Sheet Entries</h2>
      <form className="flex gap-2 mb-4" onSubmit={handleSubmit}>
        <select
          required
          value={form.type || ''}
          onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
        >
          <option value="">Type</option>
          <option value="ASSET">Asset</option>
          <option value="LIABILITY">Liability</option>
          <option value="EQUITY">Equity</option>
        </select>
        <input
          required
          type="text"
          placeholder="Name"
          value={form.name || ''}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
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
          placeholder="Description"
          value={form.description || ''}
          onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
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
              <div className="p-4 text-center text-gray-500">No balance sheet entries found.</div>
            )}
          </div>
        </div>
      </div>
      {/* Pagination display */}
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
