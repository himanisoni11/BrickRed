import React from 'react';
import { IoIosArrowBack } from 'react-icons/io';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';

interface LocationHeaderProps {
  title: string;
  subtitle: string;
  onBack: () => void;
  actionLabel?: string;
  onAction?: () => void;
  isEditMode?: boolean;
}

const LocationHeader: React.FC<LocationHeaderProps> = ({
  title,
  subtitle,
  onBack,
  actionLabel = 'Cancel',
  onAction,
  isEditMode = false,
}) => {
  return (
    <header className="flex justify-between mb-8">
      <div className="flex items-start">
        <button
          onClick={onBack}
          className="text-3xl mt-1 text-[#5E6C84]"
        >
          <IoIosArrowBack />
        </button>
        <div className="flex flex-col ml-2">
          <h1 className="text-4xl font-semibold font-montserrat">
            {title}
          </h1>
          <p className="text-[#5E6C84]">{subtitle}</p>
        </div>
      </div>
      <ButtonFromTheme
        outline={true}
        className={`border border-solid rounded-md my-2.5 px-10 hover:text-white`}
        onClick={onAction || onBack}
      >
        {actionLabel}
      </ButtonFromTheme>
    </header>
  );
};

export default LocationHeader;
