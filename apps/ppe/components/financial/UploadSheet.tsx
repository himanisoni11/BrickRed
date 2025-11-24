import React, { useState, useRef } from 'react';
import { CloudArrowUpIcon } from '@heroicons/react/24/outline';

interface UploadSheetProps {
  onUpload: (type: 'ASSET_VALUATION' | 'BALANCE_SHEET' | 'FINANCIAL_EVENTS', rows: any[]) => Promise<void>;
}

const UploadSheet: React.FC<UploadSheetProps> = ({ onUpload }) => {
  const [uploadType, setUploadType] = useState<'ASSET_VALUATION' | 'BALANCE_SHEET' | 'FINANCIAL_EVENTS'>('BALANCE_SHEET');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadTypeOptions = [
    { value: 'BALANCE_SHEET', label: 'Balance Sheet' },
    { value: 'ASSET_VALUATION', label: 'Asset Valuation' },
    { value: 'FINANCIAL_EVENTS', label: 'Financial Events' }
  ];

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const text = await file.text();
      const lines = text.split('\n').filter(line => line.trim());
      const headers = lines[0].split(',').map(h => h.trim());
      
      const rows = lines.slice(1).map(line => {
        const values = line.split(',').map(v => v.trim());
        const row: any = {};
        headers.forEach((header, index) => {
          row[header] = values[index] || '';
        });
        return row;
      });

      await onUpload(uploadType, rows);
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-4 space-y-4">
      <h3
        style={{
          fontFamily: 'Poppins, sans-serif',
          fontWeight: 600,
          fontSize: '18px',
          lineHeight: '27px',
          color: '#17355D',
          margin: 0,
        }}
      >
        Upload Financial Data
      </h3>
      
      <div className="space-y-3">
        <div>
          <label
            style={{
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 500,
              fontSize: '14px',
              lineHeight: '21px',
              color: '#333333',
            }}
            className="block mb-2"
          >
            Upload Type
          </label>
          <select
            value={uploadType}
            onChange={(e) => setUploadType(e.target.value as any)}
            disabled={uploading}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              fontFamily: 'Poppins, sans-serif',
              fontSize: '14px',
            }}
          >
            {uploadTypeOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            style={{
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 500,
              fontSize: '14px',
              lineHeight: '21px',
              color: '#333333',
            }}
            className="block mb-2"
          >
            CSV File
          </label>
          <div className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors ${
            uploading 
              ? 'border-blue-300 bg-blue-50' 
              : 'border-gray-300 hover:border-gray-400'
          }`}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
              id="csvUpload"
            />
            <label htmlFor="csvUpload" className={`cursor-pointer ${uploading ? 'cursor-not-allowed' : ''}`}>
              <CloudArrowUpIcon className={`w-8 h-8 mx-auto mb-2 ${uploading ? 'text-blue-500' : 'text-gray-400'}`} />
              <p
                style={{
                  fontFamily: 'Poppins, sans-serif',
                  fontSize: '14px',
                  color: uploading ? '#3b82f6' : '#666666',
                }}
              >
                {uploading ? 'Uploading...' : 'Click to upload CSV file'}
              </p>
            </label>
          </div>
        </div>

        <div className="text-xs text-gray-500 space-y-1">
          {uploadType === 'BALANCE_SHEET' && (
            <>
              <p>Expected columns for Balance Sheet:</p>
              <p className="font-mono">Type, Name, Value, Description, Date</p>
            </>
          )}
          {uploadType === 'ASSET_VALUATION' && (
            <>
              <p>Expected columns for Asset Valuation:</p>
              <p className="font-mono">Asset Type, Value, Source, Date</p>
            </>
          )}
          {uploadType === 'FINANCIAL_EVENTS' && (
            <>
              <p>Expected columns for Financial Events:</p>
              <p className="font-mono">Date, Event Type, Animal Tag, Cost, Revenue, Description</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadSheet;