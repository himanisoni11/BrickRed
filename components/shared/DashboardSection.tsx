import React, { ReactNode } from 'react';

interface DashboardSectionProps {
  title: string;
  titleColor?: string;
  children: ReactNode;
  className?: string;
}

const DashboardSection: React.FC<DashboardSectionProps> = ({
  title,
  titleColor = 'text-white',
  children,
  className = '',
}) => {
  return (
    <section className={className}>
      <div className="mb-3">
        <h2 className={`text-xl font-thin ${titleColor} mb-1 ml-1`}>{title}</h2>
      </div>
      {children}
    </section>
  );
};

export default DashboardSection;
