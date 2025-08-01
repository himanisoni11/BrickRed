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
    <div
      style={{
        minHeight: '235px',
        width: '100%',
        maxWidth: '364px',
        background: '#FFFFFF 0% 0% no-repeat padding-box',
        border: '1px solid #DBD8D8',
        borderRadius: '8px',
        opacity: 1,
      }}
      className="overflow-hidden px-4 py-5"
    >
      {/* Header: flex row, space-between, no fixed width/height */}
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
              // Remove width/height
            }}
            className="mb-0 leading-tight"
          >
            {title}
          </h3>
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
              // Remove width/height
            }}
            className="font-normal pt-[5px] whitespace-nowrap"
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
                maxWidth: '330px',
                width: '100%',
                height: '37px',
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
            >
              <span
                style={{
                  height: '23px',
                  color: '#17355D',
                  textAlign: 'left',
                  fontFamily: 'Poppins, sans-serif',
                  fontWeight: 400,
                  fontSize: '16px',
                  lineHeight: '25px',
                  letterSpacing: '0px',
                  opacity: 1,
                }}
              >
                {item.label}
              </span>
              <span
                style={{
                  height: '25px',
                  color: '#707070',
                  textAlign: 'right',
                  fontFamily: 'Poppins, sans-serif',
                  fontWeight: 500,
                  fontSize: '18px',
                  lineHeight: '27px',
                  letterSpacing: '0px',
                  opacity: 1,
                }}
              >
                {item.value}
              </span>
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
