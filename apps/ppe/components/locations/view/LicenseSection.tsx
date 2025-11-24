import React from 'react';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import { Error, Loading } from '@/components/shared';

interface License {
  License: {
    name: string;
    price: number;
    description: string;
  };
  createdAt: string;
}

interface LicenseSectionProps {
  isLoading: boolean;
  isError: Error | null;
  licenses: License[];
  onOpen: () => void;
}

const LicenseSection: React.FC<LicenseSectionProps> = ({ isLoading, isError, licenses, onOpen }) => (
  <div className="bg-white dark:bg-backgroundColor dark:border-borderColor dark:border rounded-[20px] flex flex-col px-8 py-4 gap-4 pb-10">
    <div className="flex justify-between border-b pb-3 items-center">
      <h2 className="font-semibold text-xl">License</h2>
      <ButtonFromTheme
        outline={true}
        className={`py-2 px-10 border rounded-md hover:text-white`}
        onClick={onOpen}
      >
        Manage or Buy New License
      </ButtonFromTheme>
    </div>
    {isLoading ? (
      <Loading />
    ) : isError ? (
      <Error message={isError.message} />
    ) : licenses.length === 0 ? (
      <p className="text-black dark:text-textColor mt-4 text-center">
        You don&#x2019;t have any active License,{' '}
        <span className="text-[#1A79F8]">Buy Now</span>.
      </p>
    ) : (
      <ul className="mt-6 flex gap-2">
        {licenses.map((license, index) => (
          <li
            key={index}
            className="text-[#17355D] border rounded-xl bg-[#F6F6F6] dark:text-textColor flex flex-col items-start p-4 flex-1 dark:bg-surfaceColor"
          >
            <div className="flex justify-between w-full mb-6 text-poppins font-normal ">
              <div className="flex-1 ">
                <input type="checkbox" className="mr-2 accent-white" />
                <span className="overflow-hidden text-ellipsis">
                  {license.License.name}
                </span>
              </div>
              <span className="overflow-hidden text-ellipsis text-right">
                ${license.License.price}
              </span>
            </div>
            <span
              className="overflow-hidden text-ellipsis w-full"
              style={{
                display: '-webkit-box',
                WebkitLineClamp: 5,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {license.License.description}
            </span>
          </li>
        ))}
      </ul>
    )}
  </div>
);

export default LicenseSection;
