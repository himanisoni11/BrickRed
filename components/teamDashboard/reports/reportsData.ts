export interface Report {
  id: string;
  title: string;
  frequency: string;
  generatedOn: string;
  author: string;
  pages: number;
  formats: string[];
}

export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  created: string;
  lastUsed: string;
  type: 'system' | 'custom';
}

export interface ScheduledReport {
  id: string;
  name: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  nextRun: string;
  recipients: string[];
  format: string;
  createdBy: string;
}

// Sample data for saved reports
export const savedReports: Report[] = [
  { 
    id: '1', 
    title: 'Daily Compliance Report', 
    frequency: 'Daily', 
    generatedOn: 'April 2, 2025', 
    author: 'System', 
    pages: 5,
    formats: ['pdf', 'excel', 'dashboard']
  },
  { 
    id: '2', 
    title: 'Weekly Compliance Summary', 
    frequency: 'Weekly', 
    generatedOn: 'April 1, 2025', 
    author: 'System', 
    pages: 12,
    formats: ['pdf', 'excel', 'dashboard']
  },
  { 
    id: '3', 
    title: 'Zone A Detailed Analysis', 
    frequency: 'Custom', 
    generatedOn: 'March 28, 2025', 
    author: 'John Smith', 
    pages: 8,
    formats: ['pdf', 'excel']
  },
  { 
    id: '4', 
    title: 'Violation Trends Report', 
    frequency: 'Weekly', 
    generatedOn: 'March 25, 2025', 
    author: 'System', 
    pages: 5,
    formats: ['pdf', 'dashboard']
  },
  { 
    id: '5', 
    title: 'Repeat Offenders Analysis', 
    frequency: 'Custom', 
    generatedOn: 'March 20, 2025', 
    author: 'Sarah Johnson', 
    pages: 7,
    formats: ['pdf', 'excel', 'dashboard']
  },
  { 
    id: '6', 
    title: 'Predictive Insights Report', 
    frequency: 'Monthly', 
    generatedOn: 'March 15, 2025', 
    author: 'System', 
    pages: 10,
    formats: ['pdf', 'dashboard']
  },
];

// Sample data for scheduled reports
export const scheduledReports: ScheduledReport[] = [
  {
    id: '1',
    name: 'Daily Safety Overview',
    frequency: 'daily',
    nextRun: 'Tomorrow, 8:00 AM',
    recipients: ['safety-team@example.com', 'managers@example.com'],
    format: 'pdf',
    createdBy: 'Admin'
  },
  {
    id: '2',
    name: 'Weekly Compliance Report',
    frequency: 'weekly',
    nextRun: 'Monday, 9:00 AM',
    recipients: ['director@example.com', 'compliance@example.com'],
    format: 'pdf,excel',
    createdBy: 'John Smith'
  },
  {
    id: '3',
    name: 'Monthly Executive Summary',
    frequency: 'monthly',
    nextRun: 'May 1, 2025, 7:00 AM',
    recipients: ['executives@example.com'],
    format: 'dashboard',
    createdBy: 'System'
  }
];

// Sample data for report templates
export const reportTemplates: ReportTemplate[] = [
  {
    id: '1',
    name: 'Standard Compliance Report',
    description: 'Complete overview of PPE compliance across all zones',
    created: 'System',
    lastUsed: 'April 1, 2025',
    type: 'system'
  },
  {
    id: '2',
    name: 'Violation Frequency Analysis',
    description: 'Analysis of violation patterns by time, location, and type',
    created: 'John Smith',
    lastUsed: 'March 25, 2025',
    type: 'custom'
  },
  {
    id: '3',
    name: 'Individual Performance Report',
    description: 'Per-person compliance tracking and history',
    created: 'Sarah Johnson',
    lastUsed: 'March 20, 2025',
    type: 'custom'
  }
];

// Get reports data based on filter criteria (to be expanded)
export const getReportData = (filter?: string): Report[] => {
  // Here you could add filtering logic based on the provided filter
  return savedReports;
};
