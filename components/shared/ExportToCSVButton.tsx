import React from 'react';
import { useDownloadCSV } from 'hooks/useDownloadCSV';

interface ExportToCSVButtonProps {
  filters: any;
}

const ExportToCSVButton: React.FC<ExportToCSVButtonProps> = ({ filters }) => {
  const { downloadCSV, isLoading, error } = useDownloadCSV({ params: filters });

  const exportToCSV = async () => {
    try {
      const blob = await downloadCSV();
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'history_data.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading CSV:', error);
    }
  };

  return (
    <>
      <button onClick={exportToCSV} className="btn btn-secondary" disabled={isLoading}>
        {isLoading ? 'Exporting...' : 'Export to CSV'}
      </button>
      {error && <div className="text-red-500">Error downloading CSV: {error.message}</div>}
    </>
  );
};

export default ExportToCSVButton;
