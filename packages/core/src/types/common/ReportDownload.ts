export interface ReportDownload {
  id: string;
  reportId: string;
  userId: string;
  downloadedAt: Date;

  // Relations
  report?: any;
  user?: any;
}

export type CreateReportDownloadInput = Omit<ReportDownload, 'id' | 'downloadedAt' | 'report' | 'user'>;
