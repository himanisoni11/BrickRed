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
            >
              {description}
            </p>
          )}
        </div>
      </div>
    </div>
  );

  const bottomRightLink = linkHref && (
    <div className="flex justify-end mt-4">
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

  const baseClass = "p-4";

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