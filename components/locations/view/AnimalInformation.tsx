import React from 'react';
import Image from 'next/image';
import bulls from 'assets/icons/bulls.svg';
import cows from 'assets/icons/cows.svg';
import calves from 'assets/icons/calves.svg';

interface Animal {
  id: string;
  name: string;
  activeAnimal: number;
  inactiveAnimal: number;
}

interface AnimalInformationProps {
  animals: Animal[];
  totalAnimals: number;
  activeAnimal: number;
  inactiveAnimal: number;
}

const animalIcon = (name: string) => {
  switch (name) {
    case 'Bulls':
      return bulls.src;
    case 'Cows':
      return cows.src;
    case 'Calves':
      return calves.src;
    default:
      return bulls.src;
  }
};

const AnimalInformation: React.FC<AnimalInformationProps> = ({ animals, totalAnimals, activeAnimal, inactiveAnimal }) => (
  <div className="bg-white dark:bg-backgroundColor dark:border-borderColor dark:border rounded-[20px] flex flex-col px-8 py-4 gap-4 pb-10 ">
    <div>
      <h2 className="text-poppins font-semibold text-xl">Animal Information</h2>
      <p className="text-poppins font-normal">Please Enter number of Active Animals</p>
    </div>
    <div className="flex gap-6">
      {animals.map((animal) => (
        <div
          key={animal.id}
          className="flex flex-col bg-[#F6FAFF] rounded-[20px] p-6 flex-1 gap-6 dark:bg-surfaceColor"
        >
          <div className="flex gap-6 items-center justify-start">
            <Image
              src={animalIcon(animal.name)}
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
              <p className="text-[#17355D] dark:text-textColor font-semibold text-2xl">
                {animal.activeAnimal}
              </p>
            </div>
            <div className="flex-1">
              <p>Inactive</p>
              <p className="text-[#17355D] dark:text-textColor font-semibold text-2xl">
                {animal.inactiveAnimal}
              </p>
            </div>
          </div>
          <div className="mt-6 font-medium text-left">
            {`Total ${animal.name}: ${animal.activeAnimal + animal.inactiveAnimal}`}
          </div>
        </div>
      ))}
    </div>
    <div className="mt-6 py-4 px-8 font-medium text-left bg-[#F6FAFF] rounded-[20px] flex flex-col dark:bg-backgroundColor">
      <p className="font-semibold">{`Total Animals: ${totalAnimals}`}</p>
      <div className="flex gap-2">
        <p>{`Total Active Animals: ${activeAnimal}`}</p>
        <p> | </p>
        <p>{`Total Inactive Animals: ${inactiveAnimal}`}</p>
      </div>
    </div>
  </div>
);

export default AnimalInformation;
