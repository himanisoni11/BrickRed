export interface ComplianceData {
  overall: number;
  ppeCompliance: Record<string, number>;
  activePpeItems: string[];
}

export interface ComplianceCountResponse {
  count: number;
}

export interface DateRange {
  startDate: Date;
  endDate: Date;
}
