import { PlusIcon } from '@heroicons/react/24/outline';
import React from 'react';
import { Button } from 'react-daisyui';
import { useRouter } from 'next/router';
//create a button to add a new farm

const AddNewFarmButton = () => {
  const router = useRouter();

  const handleAddFarm = () => {
    router.push('/teams/testteam/locations/new');
  };

  return (
    <Button 
      onClick={handleAddFarm} 
      className="flex justify-start items-center shadow-inner border-radius-6 opacity-100 bg-[#6E00FF] hover:bg-[#BC2023] hover:text-white hover:shadow-[inset_0px_1px_2px_#0000000F] group"
    >
      <span className='flex items-center text-center font-poppins justify-center w-6 h-6 rounded-full bg-white text-black group-hover:text-red-500'>
        <PlusIcon className='h-3'/>
      </span>
      <span className='ml-2 font-light text-sm text-white font-poppins'>Add New Farm</span>
    </Button>
  );
};

export default AddNewFarmButton;