import React from 'react';
import { FormikProps } from 'formik';

interface FarmLocationFormProps {
  formik: FormikProps<any>;
  inputClass: string;
  groupFieldClass: string;
}

const FarmLocationForm: React.FC<FarmLocationFormProps> = ({
  formik,
  inputClass,
  groupFieldClass,
}) => {
  return (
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
        {formik.touched.farmName && formik.errors.farmName && (
          <div className="text-red-500">{formik.errors.farmName}</div>
        )}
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
          {formik.touched.address1 && formik.errors.address1 && (
            <div className="text-red-500">{formik.errors.address1}</div>
          )}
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
            {formik.touched.zip && formik.errors.zip && (
              <div className="text-red-500">{formik.errors.zip}</div>
            )}
            <input
              type="text"
              className={`${inputClass} flex-1`}
              name="state"
              onChange={formik.handleChange}
              value={formik.values.state}
              placeholder="State"
            />
            {formik.touched.state && formik.errors.state && (
              <div className="text-red-500">{formik.errors.state}</div>
            )}
            <input
              type="text"
              className={`${inputClass} flex-1`}
              name="city"
              onChange={formik.handleChange}
              value={formik.values.city}
              placeholder="City"
            />
            {formik.touched.city && formik.errors.city && (
              <div className="text-red-500">{formik.errors.city}</div>
            )}
          </div>
        </div>
      </label>
    </div>
  );
};

export default FarmLocationForm;
