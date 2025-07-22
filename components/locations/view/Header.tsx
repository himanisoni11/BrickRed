import React from 'react';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import { IoIosArrowBack } from 'react-icons/io';
import { useRouter } from 'next/router';

interface HeaderProps {
  name: string;
  locationType: string;
  onEdit: () => void;
}

const Header: React.FC<HeaderProps> = ({ name, locationType, onEdit }) => {
  const router = useRouter();
  return (
    <header className="flex justify-between mb-2">
      <div className="flex items-start">
        <button
          onClick={() => router.back()}
          className="text-3xl mt-1 text-[#5E6C84]"
        >
          <IoIosArrowBack />
        </button>
        <div className="ml-2">
          <h1 className="text-4xl font-semibold font-montserrat">{name}</h1>
          <p className="text-[#5E6C84]">{locationType} Details</p>
        </div>
      </div>
      <ButtonFromTheme
        className={`border border-solid text-white rounded-md my-2.5 px-10 hover:text-white`}
        onClick={onEdit}
      >
        Edit
      </ButtonFromTheme>
    </header>
  );
};

export default Header;
