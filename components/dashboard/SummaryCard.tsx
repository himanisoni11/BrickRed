import React, { ReactNode } from 'react';
import Link from 'next/link';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';

interface SummaryCardProps {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  primaryActionLabel?: string;
  primaryActionHref?: string;
  secondaryActionLabel?: string;
  secondaryActionHref?: string;
  primaryColor?: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  icon,
  children,
  primaryActionLabel,
  primaryActionHref,
  secondaryActionLabel,
  secondaryActionHref,
  primaryColor,
}) => {
  const headerContent = (
    <div className="flex justify-between items-center p-5 border-b border-borderColor">
      <div className="flex items-center">
        {icon && <div className="mr-3">{icon}</div>}
        <h3 className="text-lg font-medium text-headerColor">{title}</h3>
      </div>
      {primaryActionHref && primaryActionLabel && (
        <Link 
          href={primaryActionHref} 
          className="text-sm hover:underline font-medium"
          style={{ color: primaryColor || '#17355D' }}
        >
          {primaryActionLabel}
        </Link>
      )}
    </div>
  );

  return (
    <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-lg overflow-hidden">
      {primaryActionHref ? (
        <Link href={primaryActionHref} className="block">
          <div className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors duration-200">
            {headerContent}
          </div>
        </Link>
      ) : (
        headerContent
      )}
      
      <div className="p-5">
        {children}
      </div>
      
      {secondaryActionLabel && secondaryActionHref && (
        <div className="p-4 border-t border-borderColor flex justify-end space-x-3">
          <Link href={secondaryActionHref} passHref>
            <ButtonFromTheme size="sm" outline>
              {secondaryActionLabel}
            </ButtonFromTheme>
          </Link>
        </div>
      )}
    </div>
  );
};

export default SummaryCard;
