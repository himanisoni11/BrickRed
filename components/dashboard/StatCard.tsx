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
<<<<<<< HEAD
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
=======
            <p className="text-xs text-headerColor mt-1">{description}</p>
          )}
        </div>
      </div>
      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-transparent text-headerColor">
        {icon}
      </div>
>>>>>>> deployment-farm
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

<<<<<<< HEAD
  // Unified style for all tiles, only color changes
  const cardStyle = {
    background: backgroundColor,
    border: '1px solid #EFEFF4',
    borderRadius: '20px',
    opacity: 1,
  };

  const baseClass = "p-4";
=======
  // Helper to convert hex to rgba with 0.3 alpha
  function hexToRgba(hex: string, alpha: number) {
    let c = hex.replace('#', '');
    if (c.length === 3) {
      c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    }
    const num = parseInt(c, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r},${g},${b},${alpha})`;
  }

  // Use 30% opacity for backgroundColor if provided and opacity > 0
  let cardStyle = {};
  if (backgroundColor) {
    // If already rgba, extract alpha
    if (backgroundColor.startsWith('rgba')) {
      // Extract alpha value
      const match = backgroundColor.match(/rgba\([^,]+,[^,]+,[^,]+,([^)]+)\)/);
      const alpha = match ? parseFloat(match[1]) : 1;
      if (alpha > 0) {
        cardStyle = { backgroundColor };
      }
    } else {
      // Use CSS variable to detect dark mode and set opacity accordingly
      cardStyle = {
        backgroundColor: `color-mix(in srgb, ${hexToRgba(backgroundColor, 0.8)}, transparent 20%)`
      };
    }
  }

  const baseClass = "border border-borderColor rounded-lg p-5 bg-surfaceColor";
>>>>>>> deployment-farm

  if (clickable && onClick) {
    return (
      <div
<<<<<<< HEAD
        className={`${baseClass} ${className} cursor-pointer hover:shadow-md transition-shadow duration-200`}
=======
        className={baseClass + " cursor-pointer hover:shadow-md transition-shadow duration-200 hover:border-gray-300 dark:hover:border-gray-600"}
>>>>>>> deployment-farm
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
<<<<<<< HEAD
      className={`${baseClass} ${className}`}
=======
      className={baseClass}
>>>>>>> deployment-farm
      style={cardStyle}
    >
      {cardContent}
      {bottomRightLink}
    </div>
  );
};

export default StatCard;