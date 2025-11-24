import React, { ReactNode } from 'react';
import Link from 'next/link';

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  linkHref?: string;
  primaryColor?: string;
  onClick?: () => void;
  clickable?: boolean;
  backgroundColor?: string;
  className?: string; // Add this line
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  description,
  linkHref,
  primaryColor,
  onClick,
  clickable = false,
  backgroundColor,
  className = "",
}) => {
  const cardContent = (
    <div className="flex justify-between">
      <div>
        <h3
          style={{
            fontFamily: 'Poppins, sans-serif',
            fontWeight: 500,
            fontSize: '20px',
            lineHeight: '30px',
            textAlign: 'left',
            letterSpacing: '0px',
            color: '#666666',
            opacity: 1,
            margin: 0,
          }}
          className="text-sm sm:text-lg sm:!text-[20px] sm:!leading-[30px]"
        >
          {title}
        </h3>
        <div className="mt-1">
          <p
            style={{
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 600,
              fontSize: '36px',
              lineHeight: '54px',
              textAlign: 'left',
              letterSpacing: '0px',
              color: '#17355D',
              opacity: 1,
              margin: 0,
            }}
            className="text-xl sm:text-4xl sm:!text-[36px] sm:!leading-[54px] leading-6"
          >
            {value}
          </p>
          {description && (
            <p
              style={{
                textAlign: 'left',
                fontFamily: 'Poppins, sans-serif',
                fontWeight: 400,
                fontSize: '16px',
                lineHeight: '25px',
                letterSpacing: '0px',
                color: '#666666',
                opacity: 1,
                margin: 0,
              }}
              className="text-xs sm:text-base sm:!text-[16px] sm:!leading-[25px]"
            >
              {description}
            </p>
          )}
        </div>
      </div>
    </div>
  );

  const bottomRightLink = linkHref && (
    <div className="flex justify-end mt-3 sm:mt-4">
      <Link
        href={linkHref}
        style={{
          textAlign: 'left',
          fontFamily: 'Poppins, sans-serif',
          fontWeight: 400,
          fontSize: '15px',
          lineHeight: '23px',
          letterSpacing: '0px',
          color: '#666666',
          opacity: 0.7,
        }}
        className="text-xs sm:text-sm sm:!text-[15px] sm:!leading-[23px]"
      >
        View All
      </Link>
    </div>
  );

  // Unified style for all tiles, only color changes
  const cardStyle = {
    background: backgroundColor,
    border: '1px solid #EFEFF4',
    borderRadius: '20px',
    opacity: 1,
  };

  const baseClass = "p-3 sm:p-4";

  if (clickable && onClick) {
    return (
      <div
        className={`${baseClass} ${className} cursor-pointer hover:shadow-md transition-shadow duration-200`}
        onClick={onClick}
        style={cardStyle}
      >
        {cardContent}
        {bottomRightLink}
      </div>
    );
  }

  return (
    <div
      className={`${baseClass} ${className}`}
      style={cardStyle}
    >
      {cardContent}
      {bottomRightLink}
    </div>
  );
};

export default StatCard;