import React from 'react';
import { FormikProps } from 'formik';

interface ContactInfoFormProps {
  formik: FormikProps<any>;
  inputClass: string;
  groupFieldClass: string;
}

const ContactInfoForm: React.FC<ContactInfoFormProps> = ({
  formik,
  inputClass,
  groupFieldClass,
}) => {
  return (
    <div className={groupFieldClass + " bg-surfaceColor border border-borderColor h-full"} style={{minHeight: '100%'}}>
      <h2 className="text-poppins font-semibold text-headerColor">Contact Information</h2>
      <div className="flex flex-col gap-6 flex-1">
        <label className="flex flex-col gap-2 w-full">
          <span className="text-textColor">Phone Number</span>
          <input
            type="text"
            className={inputClass + " w-full"}
            name="phoneNumber"
            onChange={formik.handleChange}
            value={formik.values.phoneNumber}
            placeholder="Phone Number"
          />
          {formik.touched.phoneNumber && formik.errors.phoneNumber && (
            <div className="text-red-500">{formik.errors.phoneNumber}</div>
          )}
        </label>
        <label className="flex flex-col gap-2 w-full">
          <span className="text-textColor">Email Id of the Manager (Optional, if any)</span>
          <input
            type="email"
            className={inputClass + " w-full"}
            name="email"
            onChange={formik.handleChange}
            value={formik.values.email}
            placeholder="Email Id"
          />
          {formik.touched.email && formik.errors.email && (
            <div className="text-red-500">{formik.errors.email}</div>
          )}
        </label>
      </div>
    </div>
  );
};

export default ContactInfoForm;
