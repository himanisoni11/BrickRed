import { format, subDays } from 'date-fns';

/**
 * Define the RepeatOffender interface
 */
export interface RepeatOffender {
  id: string;
  name: string;
  employeeId: string;
  department: string;
  zone: string;
  violations: number;
  lastViolation: Date; // Date of last violation
  lastViolationType: string; // Type of last violation
  riskLevel: 'high' | 'medium' | 'low';
}

/**
 * Sample repeat offenders data
 */
const repeatOffendersData: RepeatOffender[] = [
  {
    id: '1',
    name: 'John Williams',
    employeeId: 'EMP001',
    department: 'Construction',
    zone: 'South Zone',
    violations: 8,
    lastViolation: subDays(new Date(), 2),
    lastViolationType: 'Missing Hard Hat',
    riskLevel: 'high'
  },
  {
    id: '2',
    name: 'Emily Rodriguez',
    employeeId: 'EMP045',
    department: 'Electrical',
    zone: 'North Zone',
    violations: 6,
    lastViolation: subDays(new Date(), 1),
    lastViolationType: 'Missing Safety Vest',
    riskLevel: 'high'
  },
  {
    id: '3',
    name: 'Michael Chen',
    employeeId: 'EMP087',
    department: 'Plumbing',
    zone: 'East Zone',
    violations: 5,
    lastViolation: subDays(new Date(), 3),
    lastViolationType: 'Missing Safety Glasses',
    riskLevel: 'medium'
  },
  {
    id: '4',
    name: 'Sarah Johnson',
    employeeId: 'EMP103',
    department: 'Management',
    zone: 'Central Zone',
    violations: 4,
    lastViolation: subDays(new Date(), 5),
    lastViolationType: 'Missing Gloves',
    riskLevel: 'medium'
  },
  {
    id: '5',
    name: 'David Smith',
    employeeId: 'EMP022',
    department: 'Construction',
    zone: 'South Zone',
    violations: 3,
    lastViolation: subDays(new Date(), 7),
    lastViolationType: 'Missing Hard Hat',
    riskLevel: 'medium'
  },
  {
    id: '6',
    name: 'James Wilson',
    employeeId: 'EMP156',
    department: 'HVAC',
    zone: 'West Zone',
    violations: 3,
    lastViolation: subDays(new Date(), 6),
    lastViolationType: 'Missing Safety Vest',
    riskLevel: 'medium'
  },
  {
    id: '7',
    name: 'Linda Garcia',
    employeeId: 'EMP078',
    department: 'Electrical',
    zone: 'North Zone',
    violations: 2,
    lastViolation: subDays(new Date(), 12),
    lastViolationType: 'Missing Gloves',
    riskLevel: 'low'
  },
  {
    id: '8',
    name: 'Robert Taylor',
    employeeId: 'EMP091',
    department: 'Plumbing',
    zone: 'East Zone',
    violations: 2,
    lastViolation: subDays(new Date(), 14),
    lastViolationType: 'Missing Safety Glasses',
    riskLevel: 'low'
  },
  {
    id: '9',
    name: 'Jessica Brown',
    employeeId: 'EMP112',
    department: 'Management',
    zone: 'Central Zone',
    violations: 1,
    lastViolation: subDays(new Date(), 21),
    lastViolationType: 'Missing Hard Hat',
    riskLevel: 'low'
  },
  {
    id: '10',
    name: 'Thomas Martinez',
    employeeId: 'EMP145',
    department: 'Construction',
    zone: 'South Zone',
    violations: 1,
    lastViolation: subDays(new Date(), 25),
    lastViolationType: 'Missing Safety Vest',
    riskLevel: 'low'
  }
];

/**
 * Get filtered and sorted offenders based on sort criteria
 */
export const getFilteredOffenders = (
  sortBy: 'violations' | 'lastViolation' | 'name' | 'department' | 'riskLevel' = 'violations',
  sortOrder: 'asc' | 'desc' = 'desc'
): RepeatOffender[] => {
  // Create a copy to avoid mutating the original data
  const offenders = [...repeatOffendersData];
  
  // Sort based on criteria
  return offenders.sort((a, b) => {
    // Handle different sort fields
    switch (sortBy) {
      case 'violations':
        return sortOrder === 'desc' 
          ? b.violations - a.violations 
          : a.violations - b.violations;
      
      case 'lastViolation':
        return sortOrder === 'desc'
          ? b.lastViolation.getTime() - a.lastViolation.getTime()
          : a.lastViolation.getTime() - b.lastViolation.getTime();
      
      case 'name':
        return sortOrder === 'desc'
          ? b.name.localeCompare(a.name)
          : a.name.localeCompare(b.name);
      
      case 'department':
        return sortOrder === 'desc'
          ? b.department.localeCompare(a.department)
          : a.department.localeCompare(b.department);
      
      case 'riskLevel':
        // Convert risk level to numeric value for sorting
        const riskValues = { high: 3, medium: 2, low: 1 };
        const aValue = riskValues[a.riskLevel] || 0;
        const bValue = riskValues[b.riskLevel] || 0;
        
        return sortOrder === 'desc'
          ? bValue - aValue
          : aValue - bValue;
      
      default:
        return 0;
    }
  });
};
