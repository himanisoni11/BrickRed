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
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  icon,
  children,
  primaryActionLabel,
  primaryActionHref,
  secondaryActionLabel,
  secondaryActionHref,
}) => {
  return (
    <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-lg overflow-hidden">
      <div className="flex justify-between items-center p-5 border-b border-borderColor">
        <div className="flex items-center">
          {icon && <div className="mr-3">{icon}</div>}
          {primaryActionHref ? (
            <Link href={primaryActionHref} passHref>
              <h3 className="text-lg font-medium text-headerColor cursor-pointer hover:underline">
                {title}
              </h3>
            </Link>
          ) : (
            <h3 className="text-lg font-medium text-headerColor">{title}</h3>
          )}
        </div>
      </div>
      
      <div className="p-5">
        {children}
      </div>
      
      {(primaryActionLabel || secondaryActionLabel) && (
        <div className="p-4 border-t border-borderColor flex justify-end space-x-3">
          {secondaryActionHref && secondaryActionLabel && (
            <Link href={secondaryActionHref} passHref>
              <ButtonFromTheme size="sm" outline>
                {secondaryActionLabel}
              </ButtonFromTheme>
            </Link>
          )}
          
          {primaryActionHref && primaryActionLabel && (
            <Link href={primaryActionHref} passHref>
              <ButtonFromTheme size="sm">
                {primaryActionLabel}
              </ButtonFromTheme>
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default SummaryCard;
