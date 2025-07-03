import React from 'react';
import { Field, ErrorMessage } from 'formik';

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
          <label className={labelStyle}>Cause of Death</label>
          <Field
            name="causeOfDeath"
            placeholder="Enter cause of death"
            className={inputStyle}
          />
          <ErrorMessage name="causeOfDeath" component="div" className={errorStyle} />
        </div>
      )}
    </div>
  );
};

export default FinancialDetailsSection;
