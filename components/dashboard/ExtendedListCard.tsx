import React from 'react';
import Link from 'next/link';

interface ExtendedListCardItem {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  date: string;
  label?: string; // Add label prop here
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
    <div
      style={{
        background: '#FFFFFF 0% 0% no-repeat padding-box',
        border: '1px solid #DBD8D8',
        borderRadius: '8px',
        opacity: 1,
        minHeight: '518px',
        minWidth: '0', // allow responsive width
        boxSizing: 'border-box',
      }}
      className="overflow-hidden pr-[18px] pl-[16px] pt-[20px] w-full"
    >
      <div className="flex justify-between items-start pl-[4px]">
        <h3
          style={{
            textAlign: 'left',
            fontFamily: 'Poppins, sans-serif',
            fontWeight: 500,
            fontSize: '22px',
            lineHeight: '33px',
            letterSpacing: '0px',
            color: '#000000',
            opacity: 1,
            marginBottom: 0,
          }}
          className="mb-0 leading-tight"
        >
          {title}
        </h3>
        {primaryActionHref && primaryActionLabel && (
          <Link
            href={primaryActionHref}
            style={{
              textAlign: 'left',
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 400,
              fontSize: '15px',
              lineHeight: '23px',
              letterSpacing: '0px',
              color: '#666666',
              opacity: 0.7,
              display: 'inline-block',
              height: '21px',
            }}
            className="font-normal"
          >
            {primaryActionLabel}
          </Link>
        )}
      </div>
      <div className="pt-[24px]">
        <div className="space-y-2">
          {items.map((item, idx) => (
            <div
              key={idx}
              style={{
                background: '#FBFBFB 0% 0% no-repeat padding-box',
                border: '1px solid #D5D5D5',
                borderRadius: '8px',
                opacity: 1,
                minHeight: '61px',
                boxSizing: 'border-box',
              }}
              className="flex justify-between items-start px-2 py-[9px]"
            >
              <div className="flex items-center gap-2">
                <div className="w-[34px] h-[34px] rounded-full bg-gray-200 flex items-center justify-center">
                  {item.icon}
                </div>
                <div>
                  <div
                    style={{
                      color: '#17355D',
                      textAlign: 'left',
                      fontFamily: 'Poppins, sans-serif',
                      fontWeight: 500,
                      fontSize: '18px',
                      lineHeight: '25px',
                      letterSpacing: '0px',
                      opacity: 1,
                      marginBottom: 0,
                    }}
                  >
                    {item.title}
                  </div>
                  {/* Add label below the title */}
                  <div
                    style={{
                      color: '#707070',
                      textAlign: 'left',
                      fontFamily: 'Poppins, sans-serif',
                      fontWeight: 400,
                      fontSize: '12px',
                      lineHeight: '54px',
                      letterSpacing: '0px',
                      opacity: 1,
                      marginBottom: 0,
                    }}
                  >
                    {/* You can set this to any label you want, or use item.label if available */}
                    {item.label}
                  </div>
                  {item.subtitle && (
                    <div className="text-xs text-textColor truncate max-w-[110px]">
                      {item.subtitle}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-start">
                <span
                  style={{
                    background: '#EAEAEA 0% 0% no-repeat padding-box',
                    borderRadius: '12px',
                    opacity: 1,
                    display: 'inline-block',
                    minWidth: '102px',
                    height: '25px',
                    textAlign: 'center',
                    lineHeight: '25px',
                    fontFamily: 'Poppins, sans-serif',
                    fontWeight: 400,
                    fontSize: '12px',
                    color: '#000000',
                    letterSpacing: '0px',
                  }}
                  className="px-[9px] pb-2"
                >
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
