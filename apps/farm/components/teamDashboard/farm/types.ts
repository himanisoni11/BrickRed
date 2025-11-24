import { Theme } from '@prisma/client';

export type DetectionStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'MODIFIED';

export interface AnimalCounts {
  date: string;
  count: number;
}

export interface AnimalSummary {
  id: string;
  name: string;
  icon: string;
  activeAnimal: number;
  inactiveAnimal: number;
  totalAnimal: number;
}

export interface ZoneData {
  id: string;
  name: string;
  count: number;
  percentage: number;
}

export interface TimeSeriesData {
  date: string;
  count: number;
  locationName?: string;
}

export interface DateFilterProps {
  filters: {
    start: Date;
    end: Date;
  };
  startDate: Date;
  endDate: Date;
  setStartDate: (date: Date) => void;
  setEndDate: (date: Date) => void;
  handleSearch: () => void;
  handleQuickDateFilter: (days: number) => void;
  showFilters: boolean;
  theme?: Theme | null;
}

export interface DashboardFiltersProps {
  viewMode: 'chart' | 'table';
  setViewMode: (mode: 'chart' | 'table') => void;
  showFilters: boolean;
  setShowFilters: (show: boolean) => void;
  selectedLocationId: string;
  handleLocationChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  handleRefresh: () => void;
  locations?: { id: string; name: string }[];
  dateFilterProps: DateFilterProps;
  theme?: Theme | null;
}

export interface AnimalCardsSectionProps {
  totalAnimals: number;
  totalActive: number;
  totalInactive: number;
  locationDetails?: { name: string } | null;
  selectedLocationId: string;
  theme?: Theme | null;
}

export interface ChartSectionProps {
  timeSeriesData: TimeSeriesData[];
  viewMode: 'chart' | 'table';
  selectedLocationId: string;
  theme?: Theme | null;
}

export interface ZoneChartSectionProps {
  zoneData: ZoneData[];
  viewMode: 'chart' | 'table';
  theme?: Theme | null;
}

export interface ExtendedFiltersProps {
  showFilters: boolean;
  onToggleFilters: () => void;
  selectedLocationId: string;
  selectedZoneId: string;
  selectedDeviceId: string;
  selectedStatus: DetectionStatus | '';
  selectedType: string;
  onLocationChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onZoneChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onDeviceChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onStatusChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onTypeChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onClearFilters: () => void;
  locations?: Array<{ id: string; name: string }>;
  locationDetails?: {
    zones?: Array<{ id: string; name: string }>;
    devices?: Array<{ id: string; name: string }>;
  } | null;
  theme?: { primaryColor?: string } | null;
}
