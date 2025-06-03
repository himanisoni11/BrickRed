import React from 'react';
import { FormikProps } from 'formik';
import { useTenantAccess } from 'utils/tenantAccess';
import { WithLoadingAndError } from '../shared';

interface LocationFormProps {
  formik: FormikProps<any>;
  inputClass: string;
  groupFieldClass: string;
}

const LocationForm: React.FC<LocationFormProps> = ({
  formik,
  inputClass,
  groupFieldClass,
}) => {
    // Get tenant type access information
    const { tenantType, isLoading: isTenantLoading } = useTenantAccess();
    const isFarmTenant = tenantType === 'Farm';
    const isPPETenant = tenantType === 'PPE';
  
    // Function to get location type name based on tenant
    const getLocationTypeName = () => {
      if (isPPETenant) return 'Facility';
      if (isFarmTenant) return 'Farm';
      return 'Location';
    };
  return (
    <WithLoadingAndError isLoading={isTenantLoading} error={null}>
      <div className={groupFieldClass}>
      <h2 className="font-bold">{getLocationTypeName()} Information</h2>
      <label className="flex flex-col w-full gap-2">
        <span className="text-textColor">{getLocationTypeName()} Name</span>
        <input
          type="text"
          name="name"
          className={inputClass + " w-full"}
          onChange={formik.handleChange}
          value={formik.values.name}
          placeholder="Please enter name of the location"
        />
        {formik.touched.name && formik.errors.name && (
          <div className="text-red-500">{formik.errors.name}</div>
        )}
      </label>
      <label className="flex flex-col w-full">
        <span className="text-textColor">Address of the {getLocationTypeName()}</span>
        <div className="flex flex-col mt-2 gap-4">
          <input
            className={inputClass + " w-full"}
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
            className={inputClass + " w-full"}
            name="address2"
            onChange={formik.handleChange}
            value={formik.values.address2}
            placeholder="Address Line 2"
          />
          <div className="flex flex-col sm:flex-row gap-2 overflow-hidden">
            <input
              type="text"
              className={inputClass + " w-full sm:w-1 sm:flex-1"}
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
              className={inputClass + " w-full sm:flex-1"}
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
              className={inputClass + " w-full sm:flex-1"}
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
    </WithLoadingAndError>
  );
};

export default LocationForm;
