import React, { useState, useEffect } from 'react';
import { Field, ErrorMessage } from 'formik';
import dynamic from 'next/dynamic';

// Dynamically import with no SSR to prevent crashes
const VoiceTextArea = dynamic(
  () => import('../../shared/VoiceTextArea'),
  { ssr: false }
);

interface FinancialDetailsSectionProps {
  inputStyle: string;
  fieldGroupStyle: string;
  labelStyle: string;
  errorStyle: string;
  showCauseOfDeath: boolean;
}

const FinancialDetailsSection: React.FC<FinancialDetailsSectionProps> = ({
  inputStyle,
  fieldGroupStyle,
  labelStyle,
  errorStyle,
  showCauseOfDeath,
}) => {
  // Add client-side detection to prevent SSR issues
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  return (
    <div className="space-y-4">
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Acquisition Date</label>
        <Field
          type="date"
          name="acquisitionDate"
          className={inputStyle}
        />
        <ErrorMessage name="acquisitionDate" component="div" className={errorStyle} />
      </div>
      
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Acquisition Cost</label>
        <Field
          type="number"
          name="acquisitionCost"
          placeholder="0.00"
          step="0.01"
          min="0"
          className={inputStyle}
        />
        <ErrorMessage name="acquisitionCost" component="div" className={errorStyle} />
      </div>
      
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Sale Date</label>
        <Field
          type="date"
          name="saleDate"
          className={inputStyle}
        />
        <ErrorMessage name="saleDate" component="div" className={errorStyle} />
      </div>
      
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Sale Price</label>
        <Field
          type="number"
          name="salePrice"
          placeholder="0.00"
          step="0.01"
          min="0"
          className={inputStyle}
        />
        <ErrorMessage name="salePrice" component="div" className={errorStyle} />
      </div>
      
      {showCauseOfDeath && (
        <div className={fieldGroupStyle}>
          {isClient ? (
            <VoiceTextArea
              name="causeOfDeath"
              placeholder="Enter cause of death"
              label="Cause of Death"
              rows={2}
            />
          ) : (
            <>
              <label className={labelStyle}>Cause of Death</label>
              <Field
                as="textarea"
                name="causeOfDeath"
                placeholder="Enter cause of death"
                className={`${inputStyle} h-20`}
              />
              <ErrorMessage name="causeOfDeath" component="div" className={errorStyle} />
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default FinancialDetailsSection;
