import useOrgTheme from 'hooks/useOrgTheme';
import useColors from 'hooks/useColors';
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

  // Get textColor from CSS variable
  const textColor = typeof window !== 'undefined' 
    ? getComputedStyle(document.documentElement).getPropertyValue('--text-color').trim()
    : '#000000';

  // Get backgroundColor from CSS variable for hover inverse effect
  const backgroundColor = typeof window !== 'undefined'
    ? getComputedStyle(document.documentElement).getPropertyValue('--background-color').trim()
    : '#ffffff';

  // Button styles with textColor border and text
  const baseStyles = {
    backgroundColor: 'transparent',
    borderColor: textColor,
    color: textColor,
  };

  // Hover styles - inverse colors
  const hoverStyles = {
    backgroundColor: textColor,
    borderColor: textColor,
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
        'btn border transition-colors duration-200',
        {
          'opacity-60 cursor-not-allowed': disabled || loading,
          'btn-sm text-xs px-2 py-1': size === 'sm',
          'btn-md text-sm px-3 py-1.5': size === 'md',
          'btn-lg text-base px-4 py-2': size === 'lg',
          'btn-xl text-lg px-6 py-3': size === 'xl',
        },
        className
      )}
      style={baseStyles}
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
