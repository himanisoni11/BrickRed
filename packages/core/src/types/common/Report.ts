import { ReportType, ReportFormat } from '../enums';

export interface Report {
  id: string;
  title: string;
  description: string | null;
  teamId: string;
  type: ReportType;
  formats: ReportFormat[];
  filePath: string | null;
  fileSize: number | null;
  pages: number;
  createdAt: Date;
  updatedAt: Date;
  generatedOn: Date;

  // Relations
  team?: any;
  downloads?: any[];
  parameters?: any;
}

export type CreateReportInput = Omit<Report, 'id' | 'createdAt' | 'updatedAt' | 'team' | 'downloads' | 'parameters'>;
export type UpdateReportInput = Partial<CreateReportInput>;
