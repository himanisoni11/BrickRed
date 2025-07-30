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
    <div
      style={{
        background: '#FFFFFF 0% 0% no-repeat padding-box',
        border: '1px solid #D5D5D5',
        borderRadius: '8px',
        opacity: 1,
        minHeight: '353px',
        minWidth: '0', // allow responsive width
        boxSizing: 'border-box',
      }}
      className="overflow-hidden px-2 py-2 w-full"
    >
      <div className="flex justify-between items-start px-4 pt-4 pb-2">
        <div>
          <h3
            style={{
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 600,
              fontSize: '20px',
              lineHeight: '30px',
              color: '#17355D',
              marginBottom: 0,
              letterSpacing: '0px',
            }}
            className="mb-0 leading-tight"
          >
            {title}
          </h3>
          {subtitle && (
            <div
              style={{
                textAlign: 'left',
                letterSpacing: '0px',
                color: '#5E6C84',
                opacity: 1,
                fontSize: '13px',
                height: '20px',
              }}
              className="mt-1"
            >
              {subtitle}
            </div>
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
              height: '21px',
            }}
            className="font-normal"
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
              <div
                style={{
                  textAlign: 'left',
                  fontFamily: 'Poppins, sans-serif',
                  fontWeight: 500,
                  fontSize: '20px',
                  lineHeight: '30px',
                  letterSpacing: '0px',
                  color: '#666666',
                  opacity: 1,
                  marginBottom: '4px',
                }}
              >
                {gridData[0]?.title}
              </div>
              <div
                style={{
                  textAlign: 'left',
                  fontFamily: 'Poppins, sans-serif',
                  fontWeight: 500,
                  fontSize: '35px',
                  lineHeight: '53px',
                  letterSpacing: '0px',
                  color: '#000000',
                  opacity: 1,
                }}
              >
                {gridData[0]?.value}
              </div>
              <div
                style={{
                  textAlign: 'left',
                  fontFamily: 'Poppins, sans-serif',
                  fontWeight: 500,
                  fontSize: '20px',
                  lineHeight: '30px',
                  letterSpacing: '0px',
                  color: '#666666',
                  opacity: 1,
                  marginTop: '24px',
                  marginBottom: '4px',
                }}
              >
                {gridData[3]?.title}
              </div>
              <div
                style={{
                  textAlign: 'left',
                  fontFamily: 'Poppins, sans-serif',
                  fontWeight: 500,
                  fontSize: '35px',
                  lineHeight: '53px',
                  letterSpacing: '0px',
                  color: '#000000',
                  opacity: 1,
                }}
              >
                {gridData[3]?.value}
              </div>
            </div>
            <div className="flex flex-col basis-1/3 max-w-1/3 items-center">
              <div
                style={{
                  textAlign: 'left',
                  fontFamily: 'Poppins, sans-serif',
                  fontWeight: 500,
                  fontSize: '20px',
                  lineHeight: '30px',
                  letterSpacing: '0px',
                  color: '#666666',
                  opacity: 1,
                  marginBottom: '4px',
                }}
                className="w-full"
              >
                {gridData[1]?.title}
              </div>
              <div
                style={{
                  textAlign: 'left',
                  fontFamily: 'Poppins, sans-serif',
                  fontWeight: 500,
                  fontSize: '35px',
                  lineHeight: '53px',
                  letterSpacing: '0px',
                  color: '#000000',
                  opacity: 1,
                }}
                className="w-full"
              >
                {gridData[1]?.value}
              </div>
              <div
                style={{
                  textAlign: 'left',
                  fontFamily: 'Poppins, sans-serif',
                  fontWeight: 500,
                  fontSize: '20px',
                  lineHeight: '30px',
                  letterSpacing: '0px',
                  color: '#666666',
                  opacity: 1,
                  marginTop: '24px',
                  marginBottom: '4px',
                }}
                className="w-full"
              >
                {gridData[4]?.title}
              </div>
              <div
                style={{
                  textAlign: 'left',
                  fontFamily: 'Poppins, sans-serif',
                  fontWeight: 500,
                  fontSize: '35px',
                  lineHeight: '53px',
                  letterSpacing: '0px',
                  color: '#000000',
                  opacity: 1,
                }}
                className="w-full"
              >
                {gridData[4]?.value}
              </div>
            </div>
            <div className="flex flex-col basis-1/3 max-w-1/3 items-end pr-0">
              <div
                style={{
                  textAlign: 'left',
                  fontFamily: 'Poppins, sans-serif',
                  fontWeight: 500,
                  fontSize: '20px',
                  lineHeight: '30px',
                  letterSpacing: '0px',
                  color: '#666666',
                  opacity: 1,
                  marginBottom: '4px',
                }}
                className="w-full"
              >
                {gridData[2]?.title}
              </div>
              <div
                style={{
                  textAlign: 'left',
                  fontFamily: 'Poppins, sans-serif',
                  fontWeight: 500,
                  fontSize: '35px',
                  lineHeight: '53px',
                  letterSpacing: '0px',
                  color: '#000000',
                  opacity: 1,
                }}
                className="w-full"
              >
                {gridData[2]?.value}
              </div>
              <div
                style={{
                  textAlign: 'left',
                  fontFamily: 'Poppins, sans-serif',
                  fontWeight: 500,
                  fontSize: '20px',
                  lineHeight: '30px',
                  letterSpacing: '0px',
                  color: '#666666',
                  opacity: 1,
                  marginTop: '24px',
                  marginBottom: '4px',
                }}
                className="w-full"
              >
                {gridData[5]?.title}
              </div>
              <div
                style={{
                  textAlign: 'left',
                  fontFamily: 'Poppins, sans-serif',
                  fontWeight: 500,
                  fontSize: '35px',
                  lineHeight: '53px',
                  letterSpacing: '0px',
                  color: '#000000',
                  opacity: 1,
                }}
                className="w-full"
              >
                {gridData[5]?.value}
              </div>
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
