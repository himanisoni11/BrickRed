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
}) => {
  const cardContent = (
    <div className="flex justify-between">
      <div>
        <h3 className="text-sm font-medium text-textColor">{title}</h3>
        <div className="mt-1">
          <p className="text-2xl font-semibold text-headerColor">{value}</p>
          {description && (
            <p className="text-xs text-textColor mt-1">{description}</p>
          )}
        </div>
      </div>
    </div>
  );

  // Always use "View All" and textColor for the link
  const bottomRightLink = linkHref && (
    <div className="flex justify-end mt-4">
      <Link
        href={linkHref}
        className="text-xs font-medium text-textColor"
      >
        View All
      </Link>
    </div>
  );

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

  if (clickable && onClick) {
    return (
      <div
        className={baseClass + " cursor-pointer hover:shadow-md transition-shadow duration-200 hover:border-gray-300 dark:hover:border-gray-600"}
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
      className={baseClass}
      style={cardStyle}
    >
      {cardContent}
      {bottomRightLink}
    </div>
  );
};

export default StatCard;