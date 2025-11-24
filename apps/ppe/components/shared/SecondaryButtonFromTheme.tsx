import { useOrgTheme } from '@saas-monorepo/core';
import { useColors } from '@saas-monorepo/core';
import { useRouter } from 'next/router';
import { ShimmerButton } from 'react-shimmer-effects';
import React, { useMemo } from 'react';
import classNames from 'classnames';
import Spinner from './Spinner';

interface SecondaryButtonFromThemeProps {
  className?: string;
  onClick?: (
    e?:
      | React.MouseEvent<HTMLButtonElement>
      | React.FormEvent<HTMLFormElement>
      | any
  ) => void;
  children: React.ReactNode;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  loading?: boolean;
  icon?: React.ReactNode;
  iconClassName?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const SecondaryButtonFromTheme: React.FC<SecondaryButtonFromThemeProps> = ({
  className = '',
  onClick,
  children,
  disabled = false,
  type = 'button',
  loading = false,
  icon,
  iconClassName = '',
  size = 'md',
}) => {
  const router = useRouter();
  const { slug } = router.query;
  const {
    theme: {
      primaryColor: themePrimaryColor,
      secondaryColor: themeSecondaryColor,
    },
    loading: themeLoading,
  } = useOrgTheme((slug as string) || '');

  const {
    primaryColor: selectedPrimaryColor,
    secondaryColor: selectedSecondaryColor,
  } = useColors();

  // Helper to darken a hex color
  function darken(hex: string, amount: number) {
    if (!hex) return hex;
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(x => x + x).join('');
    let r = parseInt(hex.substr(0, 2), 16);
    let g = parseInt(hex.substr(2, 2), 16);
    let b = parseInt(hex.substr(4, 2), 16);
    r = Math.max(0, Math.min(255, Math.round(r * (1 - amount))));
    g = Math.max(0, Math.min(255, Math.round(g * (1 - amount))));
    b = Math.max(0, Math.min(255, Math.round(b * (1 - amount))));
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  // Get textColor and backgroundColor from CSS variables
  let textColor = '#000000';
  let backgroundColor = '#ffffff';
  let isDark = false;
  if (typeof window !== 'undefined') {
    textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-color').trim() || '#000000';
    backgroundColor = getComputedStyle(document.documentElement).getPropertyValue('--background-color').trim() || '#ffffff';
    // crude check for dark mode
    isDark = document.documentElement.classList.contains('dark');
  }

  // Make button much darker on light, a little darker on dark
  const baseBtnColor = isDark ? darken(textColor, 0.2) : darken(textColor, 0.7);
  const baseStyles = {
    backgroundColor: 'transparent',
    borderColor: baseBtnColor,
    color: baseBtnColor,
};

  // Hover: background is lighter than border/text color
  const hoverBgColor = isDark
    ? darken(textColor, 0.12) // slightly lighter dark for dark mode
    : darken(textColor, 0.45); // not as dark for light mode
  const hoverStyles = {
    backgroundColor: hoverBgColor,
    borderColor: baseBtnColor,
    color: backgroundColor,
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled && !loading) {
      Object.assign(e.currentTarget.style, hoverStyles);
    }
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled && !loading) {
      Object.assign(e.currentTarget.style, baseStyles);
    }
  };

  if (themeLoading) {
    return <ShimmerButton size="md" />;
  }

  return (
    <button
      disabled={disabled || loading}
      className={classNames(
        'btn border transition-colors duration-200 font-normal',
        {
          'opacity-60 cursor-not-allowed': disabled || loading,
          'btn-sm text-xs px-2 py-1': size === 'sm',
          'btn-md text-sm px-3 py-1.5': size === 'md',
          'btn-lg text-base px-4 py-2': size === 'lg',
          'btn-xl text-lg px-6 py-3': size === 'xl',
        },
        className
      )}
      style={{ ...baseStyles, fontWeight: 400 }}
      type={type}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
    >
      {loading ? (
        <Spinner />
      ) : (
        <>
          {icon && <span className={`icon ${iconClassName}`}>{icon}</span>}
          {children}
        </>
      )}
    </button>
  );
};

export default SecondaryButtonFromTheme;
