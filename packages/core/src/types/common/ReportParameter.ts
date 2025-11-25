export interface ReportParameter {
  id: string;
  reportId: string;
  startDate: Date;
  endDate: Date;
  locationId: string | null;
  zoneId: string | null;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  report?: any;
}

export type CreateReportParameterInput = Omit<ReportParameter, 'id' | 'createdAt' | 'updatedAt' | 'report'>;
export type UpdateReportParameterInput = Partial<CreateReportParameterInput>;
