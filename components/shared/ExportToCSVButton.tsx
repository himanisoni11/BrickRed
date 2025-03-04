import React from 'react';
import { useDownloadCSV } from 'hooks/useDownloadCSV';
import { exportToCSV } from '@/lib/exportToCSV'; // Import the new utility function

interface ExportToCSVButtonProps {
  filters: any;
}

const ExportToCSVButton: React.FC<ExportToCSVButtonProps> = ({ filters }) => {
  const { downloadCSV, isLoading, error } = useDownloadCSV({ params: filters });

  const handleExport = async () => {
    try {
      await exportToCSV(downloadCSV);
    } catch (error) {
      console.error('Error downloading CSV:', error);
    }
  };

  return (
    /* eslint-disable i18next/no-literal-string */
    <>
      <button
        onClick={handleExport}
        className="btn btn-secondary"
        disabled={isLoading}
      >
        {isLoading ? 'Exporting...' : 'Export to CSV'}
      </button>
      {error && (
        <div className="text-red-500">
          Error downloading CSV: {error.message}
        </div>
      )}
    </>
  );
};

export default ExportToCSVButton;
