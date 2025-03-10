import useOrgTheme from 'hooks/useOrgTheme';
import useColors from 'hooks/useColors';
import { useRouter } from 'next/router';
import { ShimmerButton } from 'react-shimmer-effects';
import React, { useEffect, useState } from 'react';
import Spinner from './Spinner';

interface ButtonFromTheme {
  className?: string;
  onClick?: (e?) => void;
  children: React.ReactNode;
  primaryColor?: string;
  secondaryColor?: string;
  outline?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  loading?: boolean;
  icon?: React.ReactNode; // Add icon property
  iconClassName?: string; // Add iconClassName property
}

const ButtonFromTheme: React.FC<ButtonFromTheme> = ({
  className = '',
  onClick,
  children,
  primaryColor: propPrimaryColor,
  secondaryColor: propSecondaryColor,
  outline = false,
  disabled = false,
  type = 'button',
  loading = false,
  icon, // Add icon to destructured props
  iconClassName = '', // Add iconClassName to destructured props
}) => {
  const router = useRouter();
  const { slug } = router.query;
  const {
    theme: {
      primaryColor: themePrimaryColor,
      secondaryColor: themeSecondaryColor,
    },
    loading: themeLoading,
  } = useOrgTheme(slug as string);
  const {
    primaryColor: selectedPrimaryColor,
    secondaryColor: selectedSecondaryColor,
  } = useColors();

  const [primaryColor, setPrimaryColor] = useState(
    propPrimaryColor || selectedPrimaryColor || themePrimaryColor
  );
  const [secondaryColor, setSecondaryColor] = useState(
    propSecondaryColor || selectedSecondaryColor || themeSecondaryColor
  );

  useEffect(() => {
    setPrimaryColor(
      propPrimaryColor || selectedPrimaryColor || themePrimaryColor
    );
  }, [themePrimaryColor, propPrimaryColor, selectedPrimaryColor]);

  useEffect(() => {
    setSecondaryColor(
      propSecondaryColor || selectedSecondaryColor || themeSecondaryColor
    );
  }, [themeSecondaryColor, propSecondaryColor, selectedSecondaryColor]);

  if (themeLoading) {
    return <ShimmerButton size="md" />;
  }

  return (
    <button
      disabled={disabled || loading} // Disable button when loading
      className={`${className} btn dark:text-textColor text-textColor border ${disabled || loading ? 'opacity-60 cursor-not-allowed' : ''}`}
      style={{
        backgroundColor: outline ? 'transparent' : primaryColor,
        borderColor: primaryColor,
        color: outline ? primaryColor : 'white',
      }}
      type={type}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.backgroundColor = secondaryColor;
          e.currentTarget.style.borderColor = secondaryColor;
          e.currentTarget.style.color = 'white';
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled) {
          e.currentTarget.style.backgroundColor = outline
            ? 'transparent'
            : primaryColor;
          e.currentTarget.style.borderColor = primaryColor;
          e.currentTarget.style.color = outline ? primaryColor : 'white';
        }
      }}
      onClick={onClick}
    >
      {loading ? <Spinner /> : (
        <>
          {icon && <span className={`icon ${iconClassName}`}>{icon}</span>} {/* Show icon if provided */}
          {children}
        </>
      )}
    </button>
  );
};

export default ButtonFromTheme;
