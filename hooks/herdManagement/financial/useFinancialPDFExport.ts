import { useState } from 'react';

interface UseFinancialPDFExportProps {
  teamSlug: string;
}

export function useFinancialPDFExport({ teamSlug }: UseFinancialPDFExportProps) {
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const exportToPDF = async (currency: string = 'USD') => {
    if (!teamSlug) {
      setError(new Error('Team slug is required'));
      return;
    }
    
    setExporting(true);
    setError(null);
    
    try {
      // Using fetch with blob response to handle PDF downloads
      const response = await fetch(`/api/teams/${teamSlug}/manage/financial/export-pdf?currency=${currency}`);
      
      // Check content type to handle different error responses
      const contentType = response.headers.get('content-type');
      
      if (!response.ok) {
        // Try to get error details
        try {
          if (contentType && contentType.includes('application/json')) {
            const errorData = await response.json();
            throw new Error(errorData?.error?.message || 'Failed to export PDF');
          } else {
            // For non-JSON errors (like HTML error pages)
            const errorText = await response.text();
            console.error('Server returned non-JSON error:', errorText.substring(0, 200) + '...');
            throw new Error(`Server error: ${response.status} ${response.statusText}`);
          }
        } catch (parseError) {
          // If we can't parse the error response
          console.error('Error parsing error response:', parseError);
          throw new Error(`Server error ${response.status}: Could not generate PDF`);
        }
      }
      
      // Verify we got a PDF
      if (!contentType || !contentType.includes('application/pdf')) {
        try {
          // Try to get more details about what was returned
          const responseText = await response.text();
          console.error('Expected PDF but got:', contentType, responseText.substring(0, 200) + '...');
          throw new Error('Server did not return a PDF file');
        } catch (e) {
          throw new Error('Server returned incorrect content type');
        }
      }
      
      // Get the blob data from response
      const blob = await response.blob();
      
      // Create a download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `financial_report_${teamSlug}.pdf`;
      document.body.appendChild(a);
      a.click();
      
      // Clean up
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      // Show success message
      console.log('PDF downloaded successfully');
      setSuccessMessage('Financial report downloaded successfully!');
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error('Error exporting PDF:', err);
      setError(err instanceof Error ? err : new Error(err?.message || 'Unknown error during PDF export'));
    } finally {
      setExporting(false);
    }
  };

  return {
    exportToPDF,
    exporting,
    error,
    successMessage,
    // Add functions to clear messages
    clearError: () => setError(null),
    clearSuccess: () => setSuccessMessage(null)
  };
}
