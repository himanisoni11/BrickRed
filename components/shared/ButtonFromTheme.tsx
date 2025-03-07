import useOrgTheme from 'hooks/useOrgTheme';
import useColors from 'hooks/useColors';
import { useRouter } from 'next/router';
import { ShimmerButton } from "react-shimmer-effects";
import React from 'react';

interface ButtonFromTheme {
  className?: string;
  onClick: (e?) => void;
  children: React.ReactNode;
  primaryColor?: string;
  secondaryColor?: string;
  outline?: boolean;
  disabled?: boolean;
}

const ButtonFromTheme: React.FC<ButtonFromTheme> = ({
  className = '',
  onClick,
  children,
  primaryColor: propPrimaryColor,
  secondaryColor: propSecondaryColor,
  outline = false,
  disabled = false,
}) => {

  const router = useRouter();
  const { slug } = router.query;
  const { theme: { primaryColor: themePrimaryColor, secondaryColor: themeSecondaryColor }, loading: themeLoading } = useOrgTheme(slug as string);
  const { primaryColor: selectedPrimaryColor, secondaryColor: selectedSecondaryColor } = useColors();

  if (themeLoading) {
    return <ShimmerButton size="md" />;
  }

  const primaryColor = propPrimaryColor || selectedPrimaryColor || themePrimaryColor;
  const secondaryColor = propSecondaryColor || selectedSecondaryColor || themeSecondaryColor;

  return (
    <button
      disabled={disabled}
      className={`${className} dark:text-textColor text-textColor border`}
      style={{
        backgroundColor: outline ? 'transparent' : primaryColor,
        borderColor: primaryColor,
        color: outline ? primaryColor : 'white',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = secondaryColor;
        e.currentTarget.style.borderColor = secondaryColor;
        e.currentTarget.style.color = 'white';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = outline ? 'transparent' : primaryColor;
        e.currentTarget.style.borderColor = primaryColor;
        e.currentTarget.style.color = outline ? primaryColor : 'white';
      }}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

export default ButtonFromTheme;
