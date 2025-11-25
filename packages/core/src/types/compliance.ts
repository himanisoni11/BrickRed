export interface ComplianceData {
  overall: number;
  ppeCompliance: Record<string, number>;
  activePpeItems: string[];
}

export interface ComplianceCountResponse {
  count: number;
}

export interface ComplianceCard {
  title: string;
  percentage: number;
  count: number;
  icon: React.ReactNode;
  showTotal?: boolean;
  trend: string;
}

