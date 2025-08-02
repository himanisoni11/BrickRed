import React, { useState } from 'react';
import { HiOutlineDocumentArrowUp, HiDocument } from 'react-icons/hi2';

type SheetType = 'ASSET_VALUATION' | 'BALANCE_SHEET';

const assetColumns = ['Asset Type', 'Value', 'Source', 'Date'];
const balanceColumns = ['Type (ASSET/LIABILITY/EQUITY)', 'Name', 'Value', 'Description', 'Date'];

function parseCSV(csv: string) {
  const lines = csv.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  return lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.trim());
    return headers.reduce((acc, h, i) => ({ ...acc, [h]: values[i] }), {});
  });
}

interface UploadSheetProps {
  onUpload: (type: SheetType, rows: any[], fileName?: string) => Promise<any>;
  onToggleView: () => void;
}

export default function UploadSheet({ onUpload, onToggleView }: UploadSheetProps) {
  const [sheetType, setSheetType] = useState<SheetType>('ASSET_VALUATION');
  const [infoOpen, setInfoOpen] = useState(true);
  const [uploadedRows, setUploadedRows] = useState<any[] | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error' | 'loading'>('idle');
  const [uploadMessage, setUploadMessage] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = evt => {
      const text = evt.target?.result as string;
      const rows = parseCSV(text);
      setUploadedRows(rows);
    };
    reader.readAsText(file);
  };

  const handleConfirm = async () => {
    if (uploadedRows) {
      setUploadStatus('loading');
      setUploadMessage('');
      try {
        console.log('Uploading:', sheetType, uploadedRows); // Debug: see if this runs
        await onUpload(sheetType, uploadedRows, uploadedFileName || undefined);
        setUploadStatus('success');
        setUploadMessage('Upload successful!');
        setUploadedRows(null);
        setUploadedFileName(null);
      } catch (err: any) {
        setUploadStatus('error');
        setUploadMessage(err?.message || 'Upload failed');
        console.error('Upload error:', err); // Debug: log error
      }
      setTimeout(() => setUploadStatus('idle'), 3000); // Hide message after 3s
    }
  };

  const columns = sheetType === 'ASSET_VALUATION' ? assetColumns : balanceColumns;

  return (
    <div className="rounded-2xl w-full min-h-[340px] p-8 flex flex-col justify-between bg-surfaceColor text-textColor shadow-sm border border-borderColor">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-poppins font-semibold text-[22px] text-headerColor m-0">Upload Sheet</h2>
          <button
            onClick={onToggleView}
            className="text-sm text-[#707070] bg-none border-none cursor-pointer underline"
            type="button"
          >
            View Sheets
          </button>
        </div>
        {infoOpen && (
          <div className="rounded-md p-4 mb-4 text-headerColor text-[15px] bg-backgroundColor border border-borderColor">
            <div>
              <b>How to use:</b> Select the sheet type, download a template, and upload a CSV file.
            </div>
            <div className="mt-2">
              <b>Required columns:</b>
              <ul className="ml-4 mt-1 list-disc">
                {columns.map(col => (
                  <li key={col}>{col}</li>
                ))}
              </ul>
            </div>
            <div className="mt-2">
              <b>Formatting:</b> The first row must be column headers. Dates should be in YYYY-MM-DD format.
            </div>
          </div>
        )}
        <div className="flex items-center gap-4 mb-4">
          <label className="font-semibold text-headerColor">Sheet Type:</label>
          <button
            type="button"
            onClick={() => setSheetType('ASSET_VALUATION')}
            className={`px-4 py-2 rounded-lg font-semibold cursor-pointer mr-2
              ${sheetType === 'ASSET_VALUATION'
                ? 'border-2 border-headerColor bg-backgroundColor text-headerColor'
                : 'border border-borderColor bg-white text-headerColor'
              }`}
          >
            Asset Valuation
          </button>
          <button
            type="button"
            onClick={() => setSheetType('BALANCE_SHEET')}
            className={`px-4 py-2 rounded-lg font-semibold cursor-pointer
              ${sheetType === 'BALANCE_SHEET'
                ? 'border-2 border-headerColor bg-backgroundColor text-headerColor'
                : 'border border-borderColor bg-white text-headerColor'
              }`}
          >
            Balance Sheet
          </button>
        </div>
      </div>
      <div className="flex-1 flex items-end justify-center">
        <label
          htmlFor="csv-upload"
          className={`w-full h-[180px] border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-lg font-semibold cursor-pointer mb-0
            ${uploadedRows
              ? 'bg-[#e6eaf2] border-headerColor text-headerColor'
              : 'bg-backgroundColor border-borderColor text-[#707070]'
            }`}
          style={{ position: 'relative' }}
        >
          {uploadedRows ? (
            <>
              <HiDocument size={60} className="mb-2 text-headerColor" />
              <span className="mb-2">{uploadedFileName || 'CSV file uploaded'}</span>
              <button
                type="button"
                onClick={handleConfirm}
                className="px-4 py-2 rounded-lg bg-headerColor text-white font-semibold shadow hover:bg-[#1a4170] transition"
                disabled={uploadStatus === 'loading'}
              >
                {uploadStatus === 'loading' ? 'Uploading...' : 'Confirm Upload'}
              </button>
            </>
          ) : (
            <>
              <HiOutlineDocumentArrowUp size={60} className="mb-2 text-[#707070]" />
              <span>Click or drag CSV file here to upload</span>
            </>
          )}
          <input
            id="csv-upload"
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleFileChange}
            disabled={!!uploadedRows}
          />
          {uploadedRows && (
            <button
              type="button"
              className="absolute top-2 right-2 text-xs text-headerColor underline bg-none border-none"
              onClick={() => { setUploadedRows(null); setUploadedFileName(null); }}
              disabled={uploadStatus === 'loading'}
            >
              Cancel
            </button>
          )}
        </label>
      </div>
      {uploadStatus !== 'idle' && (
        <div
          className={`mt-4 px-4 py-2 rounded text-sm font-semibold text-center ${
            uploadStatus === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : uploadStatus === 'error'
              ? 'bg-red-50 text-red-700 border border-red-200'
              : 'bg-blue-50 text-blue-700 border border-blue-200'
          }`}
        >
          {uploadMessage}
        </div>
      )}
    </div>
  );
}