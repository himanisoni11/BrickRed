import React from 'react';
import Link from 'next/link';

interface ListCardItem {
  label: string;
  value: React.ReactNode;
}

interface ListCardProps {
  title: string;
  subtitle?: string;
  primaryActionLabel?: string;
  primaryActionHref?: string;
  items: ListCardItem[];
  infoLabel?: string;
  children?: React.ReactNode;
}

const ListCard: React.FC<ListCardProps> = ({
  title,
  subtitle,
  primaryActionLabel,
  primaryActionHref,
  items,
  infoLabel,
  children,
}) => {
  return (
    <div
      style={{
        minHeight: '235px',
        width: '100%',
        background: '#FFFFFF 0% 0% no-repeat padding-box',
        border: '1px solid #DBD8D8',
        borderRadius: '8px',
        opacity: 1,
      }}
      className="overflow-hidden px-3 sm:px-4 py-4 sm:py-5"
    >
      <div className="flex justify-between items-center px-1 pb-2">
        <div className="flex flex-col">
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
          {subtitle && (
            <p
              style={{
                textAlign: 'left',
                fontFamily: 'Poppins, sans-serif',
                fontWeight: 400,
                fontSize: '13px',
                lineHeight: '20px',
                letterSpacing: '0px',
                color: '#5E6C84',
                opacity: 1,
                marginTop: '4px',
                marginBottom: 0,
              }}
              className="text-xs sm:!text-[13px] sm:!leading-[20px]"
            >
              {subtitle}
            </p>
          )}
        </div>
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
            }}
            className="font-normal pt-[5px] whitespace-nowrap text-xs sm:text-sm sm:!text-[15px] sm:!leading-[23px]"
          >
            {primaryActionLabel}
          </Link>
        )}
      </div>
      <div className="pt-2">
        <div className="space-y-1">
          {items.map((item, idx) => (
            <div
              key={idx}
              style={{
                width: '100%',
                height: '32px',
                background: '#FBFBFB 0% 0% no-repeat padding-box',
                border: '1px solid #D5D5D5',
                borderRadius: '8px',
                opacity: 1,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingLeft: '8px',
                paddingRight: '8px',
              }}
              className="sm:h-[37px]"
            >
              <span
                style={{
                  height: '20px',
                  color: '#17355D',
                  textAlign: 'left',
                  fontFamily: 'Poppins, sans-serif',
                  fontWeight: 400,
                  fontSize: '16px',
                  lineHeight: '25px',
                  letterSpacing: '0px',
                  opacity: 1,
                }}
                className="sm:h-[23px] text-sm sm:text-base sm:!text-[16px] sm:!leading-[25px]"
              >
                {item.label}
              </span>
              <span
                style={{
                  height: '22px',
                  color: '#707070',
                  textAlign: 'right',
                  fontFamily: 'Poppins, sans-serif',
                  fontWeight: 500,
                  fontSize: '18px',
                  lineHeight: '27px',
                  letterSpacing: '0px',
                  opacity: 1,
                }}
                className="sm:h-[25px] text-base sm:text-lg sm:!text-[18px] sm:!leading-[27px]"
              >
                {item.value}
              </span>
            </div>
          ))}
        </div>
        {infoLabel && (
          <div className="px-2 mt-2 text-xs sm:text-sm text-textColor">{infoLabel}</div>
        )}
        {children && (
          <div className="mt-2">
            {children}
          </div>
        )}
      </div>
    </div>
  );
};

export default ListCard;
