import React from 'react';
import Link from 'next/link';

interface ExtendedListCardItem {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  date: string;
}

interface ExtendedListCardProps {
  title: string;
  primaryActionLabel?: string;
  primaryActionHref?: string;
  items: ExtendedListCardItem[];
}

const ExtendedListCard: React.FC<ExtendedListCardProps> = ({
  title,
  primaryActionLabel,
  primaryActionHref,
  items,
}) => {
  return (
    <div className="bg-white border border-borderColor rounded-lg px-2 py-2">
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
        <div className="space-y-2">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="flex justify-between items-center bg-gray-50 rounded-lg border border-borderColor px-2 py-2"
            >
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                  {item.icon}
                </div>
                <div>
                  <div className="text-sm font-semibold text-headerColor leading-tight">{item.title}</div>
                  {item.subtitle && (
                    <div className="text-xs text-textColor truncate max-w-[110px]">
                      {item.subtitle}
                    </div>
                  )}
                </div>
              </div>
              <div>
                <span className="text-xs font-semibold text-headerColor bg-gray-100 rounded-lg px-3 py-1">
                  {item.date}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ExtendedListCard;
