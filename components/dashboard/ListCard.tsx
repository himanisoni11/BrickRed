import React from 'react';
import Link from 'next/link';

interface ListCardItem {
  label: string;
  value: React.ReactNode;
}

interface ListCardProps {
  title: string;
  primaryActionLabel?: string;
  primaryActionHref?: string;
  items: ListCardItem[];
  infoLabel?: string;
}

const ListCard: React.FC<ListCardProps> = ({
  title,
  primaryActionLabel,
  primaryActionHref,
  items,
  infoLabel,
}) => {
  return (
    <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-lg overflow-hidden px-2 py-2">
      <div className="flex justify-between items-start px-2 pt-4 pb-2">
        <h3 className="text-[16px] font-semibold text-headerColor mb-0 leading-tight">{title}</h3>
        {primaryActionHref && primaryActionLabel && (
          <Link
            href={primaryActionHref}
            className="text-xs font-medium text-textColor"
          >
            {primaryActionLabel}
          </Link>
        )}
      </div>
      <div className="px-2 pt-1 pb-4">
        <div className="space-y-1">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="flex justify-between items-center bg-gray-50 rounded-lg border border-borderColor px-2 py-1"
            >
              <span className="text-sm font-medium text-textColor">{item.label}</span>
              <span className="text-sm font-semibold text-headerColor">{item.value}</span>
            </div>
          ))}
        </div>
        {infoLabel && (
          <div className="px-2 mt-2 text-sm text-textColor">{infoLabel}</div>
        )}
      </div>
    </div>
  );
};

export default ListCard;
