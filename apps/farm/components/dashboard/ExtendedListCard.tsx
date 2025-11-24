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
        minWidth: '0',
        boxSizing: 'border-box',
      }}
      className="overflow-hidden pr-3 sm:pr-[18px] pl-3 sm:pl-[16px] pt-4 sm:pt-[20px] w-full"
    >
      <div className="flex justify-between items-start pl-1 sm:pl-[4px]">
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
          className="mb-0 leading-tight text-lg sm:text-xl sm:!text-[22px] sm:!leading-[33px]"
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
            className="font-normal text-xs sm:text-sm sm:!text-[15px] sm:!leading-[23px]"
          >
            {primaryActionLabel}
          </Link>
        )}
      </div>
      <div className="pt-4 sm:pt-[24px]">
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
              className="flex justify-between items-start px-2 py-2 sm:py-[9px]"
            >
              <div className="flex items-center gap-2">
                <div className="w-[28px] h-[28px] sm:w-[34px] sm:h-[34px] rounded-full bg-gray-200 flex items-center justify-center">
                  {item.icon}
                </div>
                <div className="min-w-0 flex-1">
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
                    className="text-base sm:text-lg sm:!text-[18px] sm:!leading-[25px] truncate"
                  >
                    {item.title}
                  </div>
                  {item.label && (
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
                      className="text-[10px] sm:text-xs sm:!text-[12px] leading-4 sm:!leading-[54px]"
                    >
                      {item.label}
                    </div>
                  )}
                  {item.subtitle && (
                    <div className="text-[10px] sm:text-xs text-textColor truncate max-w-[80px] sm:max-w-[110px]">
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
                    minWidth: '80px',
                    height: '20px',
                    textAlign: 'center',
                    lineHeight: '20px',
                    fontFamily: 'Poppins, sans-serif',
                    fontWeight: 400,
                    fontSize: '12px',
                    color: '#000000',
                    letterSpacing: '0px',
                  }}
                  className="px-2 pb-1 sm:min-w-[102px] sm:h-[25px] sm:px-[9px] sm:pb-2 sm:!leading-[25px] text-[10px] sm:!text-[12px]"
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
