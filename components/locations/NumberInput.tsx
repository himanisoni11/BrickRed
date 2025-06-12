import React, { useState, useEffect } from 'react';
import { FormikProps } from 'formik';
import { IoIosArrowUp, IoIosArrowDown } from 'react-icons/io';

interface NumberInputProps {
  name: string;
  formik: FormikProps<any>;
  title: string;
}

const NumberInput: React.FC<NumberInputProps> = ({ name, formik, title }) => {
  const [value, setValue] = useState(formik.values[name] || 0);

  useEffect(() => {
    setValue(formik.values[name] || 0);
  }, [formik.values[name]]);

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
    <div className="text-left text-textColor flex flex-col flex-1">
      {title}
      <div className="flex bg-surfaceColor items-center border border-borderColor rounded overflow-hidden w-full sm:w-[120px]">
        <input
          type="number"
          value={value}
          onChange={(e) => {
            const newValue = Number(e.target.value);
            setValue(newValue);
            formik.setFieldValue(name, newValue);
          }}
          className="w-full bg-surfaceColor font-semibold text-l placeholder:font-semibold outline-none border-r border-borderColor text-center"
        />
        <div className="flex flex-col">
          <button
            type="button"
            onClick={handleIncrement}
            className="px-2 bg-surfaceColor text-sm flex border-b border-borderColor justify-center items-center rounded-tr"
          >
            <IoIosArrowUp />
          </button>
          <button
            type="button"
            onClick={handleDecrement}
            className="px-2 bg-surfaceColor text-sm flex justify-center items-center rounded-tr"
          >
            <IoIosArrowDown />
          </button>
        </div>
      </div>
    </div>
  );
};

export default NumberInput;
