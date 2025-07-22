import React from 'react';
import DashboardHeader from '@/components/shared/DashboardHeader';
import { WithLoadingAndError } from '@/components/shared';

interface DashboardLayoutProps {
  title: string;
  primaryColor: string;
  currentTime?: string;
  formattedDate?: string;
  showDatePicker?: boolean;
  selectedDate?: Date;
  onDateChange?: (date: Date) => void;
  isLoading?: boolean;
  error?: any;
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  title,
  primaryColor,
  currentTime,
  formattedDate,
  showDatePicker = false,
  selectedDate,
  onDateChange,
  isLoading = false,
  error = null,
  children,
}) => {
  return (
    <div className="bg-gray-100 dark:bg-backgroundColor min-h-screen">
      <DashboardHeader
        title={title}
        primaryColor={primaryColor}
        showDatePicker={showDatePicker}
        selectedDate={selectedDate}
        onDateChange={onDateChange}
        formattedDate={formattedDate}
        currentTime={currentTime}
      />
      
      <WithLoadingAndError isLoading={isLoading} error={error}>
        <div className="px-4 py-6 space-y-6">
          {children}
        </div>
      </WithLoadingAndError>
    </div>
  );
};

export default DashboardLayout;
