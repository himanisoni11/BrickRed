import useOrgTheme from 'hooks/useOrgTheme';
import useColors from 'hooks/useColors';
import { useRouter } from 'next/router';
import { ShimmerButton } from 'react-shimmer-effects';
import React, { useMemo } from 'react';
import Spinner from './Spinner';

interface ButtonFromThemeProps {
  className?: string;
  onClick?: (
    e?:
      | React.MouseEvent<HTMLButtonElement>
      | React.FormEvent<HTMLFormElement>
      | any
  ) => void;
  children: React.ReactNode;
  primaryColor?: string;
  secondaryColor?: string;
  outline?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  loading?: boolean;
  icon?: React.ReactNode;
  iconClassName?: string;
}

const ButtonFromTheme: React.FC<ButtonFromThemeProps> = ({
  className = '',
  onClick,
  children,
  primaryColor: propPrimaryColor,
  secondaryColor: propSecondaryColor,
  outline = false,
  disabled = false,
  type = 'button',
  loading = false,
  icon,
  iconClassName = '',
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

  // Calculate final colors with proper priority (props > selected > theme)
  const primaryColor = useMemo(
    () => propPrimaryColor || selectedPrimaryColor || themePrimaryColor,
    [propPrimaryColor, selectedPrimaryColor, themePrimaryColor]
  );

  const secondaryColor = useMemo(
    () => propSecondaryColor || selectedSecondaryColor || themeSecondaryColor,
    [propPrimaryColor, selectedPrimaryColor, themePrimaryColor]
  );

  // Button styles based on outline and color props
  const baseStyles = {
    backgroundColor: outline ? 'transparent' : primaryColor,
    borderColor: primaryColor,
    color: outline ? primaryColor : 'white',
  };

  // Hover styles for onMouseEnter
  const hoverStyles = {
    backgroundColor: secondaryColor,
    borderColor: secondaryColor,
    color: 'white',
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
      className={`${className} btn dark:text-textColor text-textColor border ${
        disabled || loading ? 'opacity-60 cursor-not-allowed' : ''
      }`}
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

export default ButtonFromTheme;
