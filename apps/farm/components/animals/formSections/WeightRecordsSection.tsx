import React from 'react';
import { Field, ErrorMessage } from 'formik';

interface WeightRecordsSectionProps {
  inputStyle: string;
  fieldGroupStyle: string;
  labelStyle: string;
  errorStyle: string;
}

const WeightRecordsSection: React.FC<WeightRecordsSectionProps> = ({
  inputStyle,
  fieldGroupStyle,
  labelStyle,
  errorStyle,
}) => {
  return (
    <div className="space-y-4">
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Birth Weight (lbs)</label>
        <Field
          type="number"
          name="birthWeight"
          placeholder="0.0"
          step="0.1"
          min="0"
          className={inputStyle}
        />
        <ErrorMessage name="birthWeight" component="div" className={errorStyle} />
      </div>
      
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Weaning Weight (lbs)</label>
        <Field
          type="number"
          name="weaningWeight"
          placeholder="0.0"
          step="0.1"
          min="0"
          className={inputStyle}
        />
        <ErrorMessage name="weaningWeight" component="div" className={errorStyle} />
      </div>
      
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Yearling Weight (lbs)</label>
        <Field
          type="number"
          name="yearlingWeight"
          placeholder="0.0"
          step="0.1"
          min="0"
          className={inputStyle}
        />
        <ErrorMessage name="yearlingWeight" component="div" className={errorStyle} />
      </div>
      
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Current Weight (lbs)</label>
        <Field
          type="number"
          name="currentWeight"
          placeholder="0.0"
          step="0.1"
          min="0"
          className={inputStyle}
        />
        <ErrorMessage name="currentWeight" component="div" className={errorStyle} />
      </div>
    </div>
  );
};

export default WeightRecordsSection;
