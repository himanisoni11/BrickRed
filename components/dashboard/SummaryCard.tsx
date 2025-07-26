import React, { ReactNode } from 'react';
import Link from 'next/link';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';

interface GridItem {
  title: string;
  value: ReactNode;
}

interface SummaryCardProps {
  title: string;
  subtitle?: string;
  gridData?: GridItem[];
  children?: ReactNode;
  primaryActionLabel?: string;
  primaryActionHref?: string;
  secondaryActionLabel?: string;
  secondaryActionHref?: string;
  primaryColor?: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  subtitle,
  gridData,
  children,
  primaryActionLabel,
  primaryActionHref,
  secondaryActionLabel,
  secondaryActionHref,
  primaryColor,
}) => {
  return (
    <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-lg overflow-hidden px-2 py-2">
      <div className="flex justify-between items-start px-4 pt-4 pb-2">
        <div>
          <h3 className="text-[17px] font-semibold text-headerColor mb-0 leading-tight">{title}</h3>
          {subtitle && (
            <div className="text-xs text-textColor mt-1">{subtitle}</div>
          )}
        </div>
        {primaryActionHref && primaryActionLabel && (
          <Link
            href={primaryActionHref}
            className="text-xs font-medium text-textColor"
          >
            {primaryActionLabel}
          </Link>
        )}
      </div>
      <div className="border-t border-2 border-borderColor mx-4 my-3" />
      <div className="px-4 pb-4">
        {gridData ? (
          <div className="flex w-full">
            <div className="flex flex-col basis-1/3 max-w-1/3 items-start">
              <div className="text-sm text-textColor mb-1">{gridData[0]?.title}</div>
              <div className="text-xl font-semibold text-headerColor">{gridData[0]?.value}</div>
              <div className="mt-6 text-sm text-textColor mb-1">{gridData[3]?.title}</div>
              <div className="text-xl font-semibold text-headerColor">{gridData[3]?.value}</div>
            </div>
            <div className="flex flex-col basis-1/3 max-w-1/3 items-center">
              <div className="w-full text-sm text-textColor mb-1">{gridData[1]?.title}</div>
              <div className="w-full text-xl font-semibold text-headerColor">{gridData[1]?.value}</div>
              <div className="mt-6 w-full text-sm text-textColor mb-1">{gridData[4]?.title}</div>
              <div className="w-full text-xl font-semibold text-headerColor">{gridData[4]?.value}</div>
            </div>
            <div className="flex flex-col basis-1/3 max-w-1/3 items-end pr-0">
              <div className="w-full text-sm text-textColor mb-1">{gridData[2]?.title}</div>
              <div className="w-full text-xl font-semibold text-headerColor">{gridData[2]?.value}</div>
              <div className="mt-6 w-full text-sm text-textColor mb-1">{gridData[5]?.title}</div>
              <div className="w-full text-xl font-semibold text-headerColor">{gridData[5]?.value}</div>
            </div>
          </div>
        ) : (
          children
        )}
      </div>
      {secondaryActionLabel && secondaryActionHref && (
        <div className="px-4 pb-4 flex justify-end space-x-3">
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
