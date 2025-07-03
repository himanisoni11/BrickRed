import React, { ReactNode } from 'react';
import Link from 'next/link';
import { ChevronLeftIcon } from '@heroicons/react/24/outline';

interface PageHeaderProps {
  title: string;
  backUrl?: string;
  children?: ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, backUrl, children }) => {
  return (
    <div className="flex flex-col md:flex-row justify-between md:items-center space-y-3 md:space-y-0">
      <div className="flex items-center space-x-2">
        {backUrl && (
          <Link href={backUrl} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200">
            <ChevronLeftIcon className="h-6 w-6 text-headerColor" aria-hidden="true" />
          </Link>
        )}
        <h2 className="text-2xl font-semibold leading-none tracking-tight font-montserrat">
          {title}
        </h2>
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        {children}
      </div>
    </div>
  );
};

export default PageHeader;
