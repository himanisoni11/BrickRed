import React from 'react';
import { FormikProps } from 'formik';
import Image from 'next/image';
import NumberInput from './NumberInput';


interface AnimalCountFormProps {
  formik: FormikProps<any>;
  groupFieldClass: string;
  totalAnimals: number;
  totalActive: number;
  totalInactive: number;
<<<<<<< HEAD
  animals: Array<{ name: string; activeAnimal: number; inactiveAnimal: number; icon?: string }>;
}

=======
  animals: Array<{ name: string; activeAnimal: number; inactiveAnimal: number }>;
}

const defaultIcons: Record<string, string> = {
  Bulls: bulls.src,
  Cows: cows.src,
  Calves: calves.src,
};
>>>>>>> deployment-farm

const AnimalCountForm: React.FC<AnimalCountFormProps> = ({
  formik,
  groupFieldClass,
  totalAnimals,
  totalActive,
  totalInactive,
  animals,
}) => {
<<<<<<< HEAD
  const animalInputField = ({ name, icon }) => {
=======
  const animalInputField = ({ name }) => {
    const icon = defaultIcons[name] || bulls.src;
>>>>>>> deployment-farm
    const activeKey = `${name.toLowerCase()}Active`;
    const inactiveKey = `${name.toLowerCase()}Inactive`;
    const activeValue = formik.values[activeKey] ?? 0;
    const inactiveValue = formik.values[inactiveKey] ?? 0;
    return (
      <div className="flex flex-col bg-[#F6FAFF] dark:bg-backgroundColor dark:border-borderColor dark:border rounded-[20px] p-6 flex-1 mb-4 sm:mb-0 sm:max-w-[50%]">
        <div className="flex gap-4 items-center justify-start">
          <div className="w-12 h-12 sm:w-20 sm:h-20 relative flex-shrink-0">
<<<<<<< HEAD
            {icon && (
              <Image
                src={icon}
                alt={name}
                fill
                className="object-contain dark:text-white"
              />
            )}
=======
            <Image
              src={icon}
              alt={name}
              fill
              className="object-contain dark:text-white"
            />
>>>>>>> deployment-farm
          </div>
          <p className="text-poppins font-semibold text-headerColor text-center w-full">
            {name}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row mt-4 gap-4">
          <NumberInput
            name={activeKey}
            formik={formik}
            title={'Active'}
          />
          <NumberInput
            name={inactiveKey}
            formik={formik}
            title={'Inactive'}
          />
        </div>
        <div className="mt-6 font-medium text-left">
          {`Total ${name}: ${activeValue + inactiveValue}`}
        </div>
      </div>
    );
  };

  return (
    <div className={groupFieldClass}>
      <div>
        <h2 className="text-poppins font-semibold">Animal Information</h2>
        <p className="text-textColor">
          Please Enter the number of active animals
        </p>
      </div>
      <div className="flex flex-col sm:flex-row gap-6 sm:flex-wrap">
<<<<<<< HEAD
        {animals.map((animal) => animalInputField({ name: animal.name, icon: animal.icon }))}
=======
        {animals.map((animal) => animalInputField({ name: animal.name }))}
>>>>>>> deployment-farm
      </div>
      <div className="mt-6 py-4 px-8 font-medium text-left bg-[#F6FAFF] dark:bg-backgroundColor dark:border-borderColor dark:border rounded-[20px] flex flex-col">
        <p className="font-semibold">{`Total Animals: ${totalAnimals}`}</p>
        <div className="flex flex-col sm:flex-row gap-2">
          <p>{`Total Active Animals: ${totalActive}`}</p>
          <p className="hidden sm:block"> | </p>
          <p>{`Total Inactive Animals: ${totalInactive}`}</p>
        </div>
      </div>
    </div>
  );
};

export default AnimalCountForm;
