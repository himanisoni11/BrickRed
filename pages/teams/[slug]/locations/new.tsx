import React, { useState } from 'react';
import { useFormik } from 'formik';
import { useRouter } from 'next/router';
import bulls from 'assets/icons/bulls.svg';
import calves from 'assets/icons/calves.svg';
import cows from 'assets/icons/cows.svg';
import AddUser from 'components/users/AddUser';

const NewLocation = () => {

  const [teamUsers, setTeamUsers] = useState([]);
  const [teamLicenses, setTeamLicenses] = useState([]);
  const [showAddUserModal, setShowAddUserModal] = useState(false);

  const groupFieldClass =
    'bg-white rounded-[20px] flex flex-col px-8 py-4 gap-4 pb-10';
  const inputClass =
    'bg-[#6A707E00] border border-[#949494] placeholder:text-[#ABAFB3] p-2 rounded-[0px] outline-none';
  const router = useRouter();
  const formik = useFormik({
    initialValues: {
      farmName: '',
      address1: '',
      address2: '',
      zip: '',
      state: '',
      city: '',
      phoneNumber: '',
      email: '',
      group3Field1: '',
      group3Field2: '',
      group4Field1: '',
      group4Field2: '',
      group5Field1: '',
      group5Field2: '',
      bullsActive: 0,
      bullsInactive: 0,
      cowsActive: 0,
      cowsInactive: 0,
      calvesActive: 0,
      calvesInactive: 0,
    },
    onSubmit: (values) => {
      // handle form submission
      console.log(values);
    },
  });

  const getTotalAnimals = () => {
    const totalBulls = formik.values.bullsActive + formik.values.bullsInactive;
    const totalCows = formik.values.cowsActive + formik.values.cowsInactive;
    const totalCalves =
      formik.values.calvesActive + formik.values.calvesInactive;
    const totalActive =
      formik.values.bullsActive +
      formik.values.cowsActive +
      formik.values.calvesActive;
    const totalInactive =
      formik.values.bullsInactive +
      formik.values.cowsInactive +
      formik.values.calvesInactive;
    const totalAnimals = totalBulls + totalCows + totalCalves;

    return { totalAnimals, totalActive, totalInactive };
  };

  const { totalAnimals, totalActive, totalInactive } = getTotalAnimals();

  const NumberInput = ({ name, formik, title }) => {
    const [value, setValue] = useState(formik.values[name]);

    const handleIncrement = () => {
      const newValue = value + 1;
      setValue(newValue);
      formik.setFieldValue(name, newValue);
    };

    const handleDecrement = () => {
      const newValue = value > 0 ? value - 1 : 0;
      setValue(newValue);
      formik.setFieldValue(name, newValue);
    };

    return (
      <div className="text-left text-[#5E6C84] flex flex-col flex-1">
        {title}
        <div className="flex items-center border border-[#707070] rounded overflow-hidden w-[120px]">
          <input
            type="number"
            value={value}
            readOnly
            onChange={(e) => {
              const newValue = Number(e.target.value);
              setValue(newValue);
              formik.setFieldValue(name, newValue);
            }}
            className="w-full bg-[#218DFA00] font-semibold text-xl placeholder:font-semibold outline-none text-center border-r"
          />
          <div className="flex flex-col">
            <button
              onClick={handleIncrement}
              className="px-2 bg-gray-200 hover:bg-gray-300 text-sm flex justify-center items-center border rounded-tr"
            >
              ▲
            </button>
            <button
              onClick={handleDecrement}
              className="px-2 bg-gray-200 hover:bg-gray-300 text-sm flex justify-center items-center"
            >
              ▼
            </button>
          </div>
        </div>
      </div>
    );
  };

  const animalInputField = ({ name, icon, formik }) => (
    <div className="flex flex-col bg-[#F6FAFF] rounded-[20px] p-6 flex-1">
      <div className="flex gap-4 items-center justify-start">
        <img src={icon} alt="icon" className="w-30 h-30" />
        <p className="text-poppins font-semibold text-[#17355D]">{name}</p>
      </div>
      <div className="flex mt-4">
        <NumberInput
          name={`${name.toLowerCase()}Active`}
          formik={formik}
          title={'Active'}
        />
        <NumberInput
          name={`${name.toLowerCase()}Inactive`}
          formik={formik}
          title={'Inactive'}
        />
      </div>
      <div className="mt-6 font-medium text-left">
        {`Total ${name}: ${formik.values[`${name.toLowerCase()}Active`] + formik.values[`${name.toLowerCase()}Inactive`]}`}
      </div>
    </div>
  );

  return (
    <form onSubmit={formik.handleSubmit} className="bg-[#f6f6fa]">
      <div className="flex flex-col gap-4">
        <header className="flex justify-between mb-8">
          <div className="flex items-start">
            <button onClick={() => router.back()}>{`<`}</button>
            <div className="ml-2">
              <h1 className="text-4xl font-semibold font-montserrat">
                New Farm
              </h1>
              <p className="text-[#5E6C84]">
                Fill in the details below to add a new farm location
              </p>
            </div>
          </div>
          <button
            className="border border-solid border-[#17355D] rounded-md my-2.5 px-10 text-[#17355D] hover:border-[#BA2025] hover:bg-[#BA2025] hover:text-white"
            onClick={() => router.back()}
          >
            Cancel
          </button>
        </header>
        <div className={groupFieldClass}>
          <h2 className="font-bold">Farm Location Information</h2>
          <label className="flex flex-col w-1/2 gap-2">
            Farm Name
            <input
              type="text"
              name="farmName"
              className={inputClass}
              onChange={formik.handleChange}
              value={formik.values.farmName}
              placeholder="Please enter name of the farm"
            />
          </label>
          <label className="flex flex-col w-1/2">
            Address of the farm
            <div className="flex flex-col mt-2 gap-4">
              <input
                className={inputClass}
                type="text"
                name="address1"
                onChange={formik.handleChange}
                value={formik.values.address1}
                placeholder="Address Line 1"
              />
              <input
                type="text"
                className={inputClass}
                name="address2"
                onChange={formik.handleChange}
                value={formik.values.address2}
                placeholder="Address Line 2"
              />
              <div className="flex gap-2 overflow-hidden">
                <input
                  type="text"
                  className={`${inputClass} w-1 flex-1`}
                  name="zip"
                  onChange={formik.handleChange}
                  value={formik.values.zip}
                  placeholder="Zip Code"
                />
                <input
                  type="text"
                  className={`${inputClass} flex-1`}
                  name="state"
                  onChange={formik.handleChange}
                  value={formik.values.state}
                  placeholder="State"
                />
                <input
                  type="text"
                  className={`${inputClass} flex-1`}
                  name="city"
                  onChange={formik.handleChange}
                  value={formik.values.city}
                  placeholder="City"
                />
              </div>
            </div>
          </label>
        </div>
        <div className={groupFieldClass}>
          <h2 className="text-poppins font-semibold">Contact Information</h2>
          <div className="flex gap-20">
            <label className="flex flex-col flex-1 gap-2">
              Phone Number
              <input
                type="text"
                className={inputClass}
                name="phoneNumber"
                onChange={formik.handleChange}
                value={formik.values.phoneNumber}
                placeholder="Phone Number"
              />
            </label>
            <label className="flex flex-col flex-1 gap-2">
              Email Id of the Farm Manager (Optional, if any)
              <input
                type="email"
                className={`${inputClass}`}
                name="email"
                onChange={formik.handleChange}
                value={formik.values.email}
                placeholder="Email Id"
              />
            </label>
          </div>
        </div>
        <div className={groupFieldClass}>
          <div>
            <h2 className="text-poppins font-semibold">Animal Information</h2>
            <p className="text-[#464A53]">
              Please Enter the number of active animals
            </p>
          </div>
          <div className="flex gap-6">
            {animalInputField({ name: 'Bulls', icon: bulls.src, formik })}
            {animalInputField({ name: 'Cows', icon: cows.src, formik })}
            {animalInputField({ name: 'Calves', icon: calves.src, formik })}
          </div>
          <div className="mt-6 py-4 px-8 font-medium text-left bg-[#F6FAFF] rounded-[20px] flex flex-col">
            <p className="font-semibold">{`Total Animals: ${totalAnimals}`}</p>
            <div className="flex gap-2">
              <p>{`Total Active Animals: ${totalActive}`}</p>
              <p> | </p>
              <p>{`Total Inactive Animals: ${totalInactive}`}</p>
            </div>
          </div>
        </div>
        <div className={groupFieldClass}>
          <div className="flex justify-between border-b pb-3 items-center">
            <h2 className="font-semibold">Users</h2>
            <div className="flex gap-4">
              <button
                className="font-[#17355D] py-2 px-10 border border-[#17355D] rounded-md hover:bg-[#BA2025] hover:border-[#BA2025] hover:text-white"
                onClick={() => setShowAddUserModal(true)}
                type="button"
              >
                Add New User
              </button>
              <button className="font-[#17355D] py-2 px-10 border border-[#17355D] rounded-md hover:bg-[#BA2025] hover:border-[#BA2025] hover:text-white">
                Add Existing User
              </button>
            </div>
          </div>
          {teamUsers.length === 0 ? (
            <p className="text-black mt-4 text-center">There is no assigned user yet.</p>
          ) : (
            <ul className="mt-4">
              {teamUsers.map((user, index) => (
                <li key={index} className="text-[#17355D]">
                  {user}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className={groupFieldClass}>
        <div className="flex justify-between border-b pb-3 items-center">
            <h2 className="font-semibold">License</h2>
            <div className="flex gap-4">
              <button className="font-[#17355D] hover:border-[#BA2025] py-2 px-10 border border-[#17355D] rounded-md hover:bg-[#BA2025] hover:text-white">
                Manage or Buy New License
              </button>
            </div>
          </div>
          {teamLicenses.length === 0 ? (
            <p className="text-black mt-4 text-center">You don't have any active License, <span className='text-[#1A79F8]'>Buy Now</span>.</p>
          ) : (
            <ul className="mt-4">
              {teamLicenses.map((license, index) => (
                <li key={index} className="text-[#17355D]">
                  {license}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className='flex gap-4 px-4'>
        <button type="submit" className='text-white py-2 px-8 bg-[#16355D] rounded-md hover:bg-[#BA2025]'>Save Farm</button>
        <button type="submit" className='rounded-md py-2 px-8 border text-[#17355D] hover:border-[#BA2025] border-[#16355D] hover:bg-[#BA2025] hover:text-white' onClick={()=>router.back()}>Cancel</button>
        </div>
      </div>
      {showAddUserModal && <AddUser onClose={() => setShowAddUserModal(false)} />}
    </form>
  );
};

export default NewLocation;
