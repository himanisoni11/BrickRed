import React, { useState, useEffect } from 'react';
import { FormikProps } from 'formik';
import { VendorFormData } from './types';
import dynamic from 'next/dynamic';

// Dynamically import with no SSR to prevent crashes
const SimpleVoiceTextArea = dynamic(
  () => import('../shared/SimpleVoiceTextArea'),
  { ssr: false }
);

interface NotesFormProps {
  formik: FormikProps<VendorFormData>;
  inputClass: string;
  groupFieldClass: string;
}

const NotesForm: React.FC<NotesFormProps> = ({ formik, inputClass, groupFieldClass }) => {
  // Add client-side detection to prevent SSR issues
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  return (
    <div className={groupFieldClass}>
      <h2 className="text-xl font-semibold text-[#16355D] dark:text-white">
        Additional Notes
      </h2>
      <div className="flex flex-col gap-2">
        {isClient ? (
          <SimpleVoiceTextArea
            value={formik.values.notes}
            onChange={(value) => formik.setFieldValue('notes', value)}
            placeholder="Enter any additional notes about this vendor"
            id="notes"
            className={inputClass}
            rows={4}
          />
        ) : (
          <textarea
            name="notes"
            value={formik.values.notes}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`${inputClass} min-h-[100px]`}
            placeholder="Enter any additional notes about this vendor"
          />
        )}
      </div>
    </div>
  );
};

export default NotesForm;
