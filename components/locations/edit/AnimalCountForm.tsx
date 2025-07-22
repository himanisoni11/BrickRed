import React from 'react';
import { FormikProps } from 'formik';
import Image from 'next/image';
import NumberInput from '../NumberInput';
import bulls from 'assets/icons/bulls.svg';

interface Animal {
  id: string;
  name: string;
  activeAnimal: number;
  inactiveAnimal: number;
}

interface AnimalCountFormProps {
  formik: FormikProps<any>;
  groupFieldClass: string;
  animals: Animal[];
  totalAnimals: number;
  totalActive: number;
  totalInactive: number;
}

const AnimalCountForm: React.FC<AnimalCountFormProps> = ({
  formik,
  groupFieldClass,
  animals,
  totalAnimals,
  totalActive,
  totalInactive,
}) => {
  return (
    <div className={groupFieldClass}>
      <div>
        <h2 className="text-poppins font-semibold text-xl">
          Animal Information
        </h2>
        <p className="text-poppins font-normal">
          Please Enter number of Active Animals
        </p>
      </div>
      <div className="flex gap-6">
        {animals.map((animal) => {
          const icon = bulls.src;
          const activeKey = `${animal.name.toLowerCase()}Active`;
          const inactiveKey = `${animal.name.toLowerCase()}Inactive`;
          const activeValue =
            typeof formik.values[activeKey] === 'number'
              ? formik.values[activeKey]
              : 0;
          const inactiveValue =
            typeof formik.values[inactiveKey] === 'number'
              ? formik.values[inactiveKey]
              : 0;
          return (
            <div
              key={animal.id}
              className="flex flex-col bg-[#F6FAFF] rounded-[20px] p-6 flex-1 gap-6 dark:bg-surfaceColor"
            >
              <div className="flex gap-6 items-center justify-start">
                <Image
                  src={icon}
                  width={15}
                  height={15}
                  alt={animal.name}
                  className="w-20 h-20"
                />
                <p className="text-poppins font-semibold text-[#17355D] dark:text-textColor text-2xl">
                  {animal.name}
                </p>
              </div>
              <div className="flex">
                <div className="flex-1">
                  <p>Active</p>
                  <NumberInput name={activeKey} formik={formik} title={''} />
                </div>
                <div className="flex-1">
                  <p>Inactive</p>
                  <NumberInput name={inactiveKey} formik={formik} title={''} />
                </div>
              </div>
              <div className="mt-6 font-medium text-left">
                {`Total ${animal.name}: ${activeValue + inactiveValue}`}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-6 py-4 px-8 font-medium text-left bg-[#F6FAFF] rounded-[20px] flex flex-col dark:bg-backgroundColor">
        <p className="font-semibold">{`Total Animals: ${totalAnimals}`}</p>
        <div className="flex gap-2">
          <p>{`Total Active Animals: ${totalActive}`}</p>
          <p> | </p>
          <p>{`Total Inactive Animals: ${totalInactive}`}</p>
        </div>
      </div>
    </div>
  );
};

export default AnimalCountForm;
