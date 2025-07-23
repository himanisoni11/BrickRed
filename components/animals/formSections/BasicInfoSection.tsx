import React from 'react';
import { Field, ErrorMessage } from 'formik';

interface BasicInfoSectionProps {
  inputStyle: string;
  fieldGroupStyle: string;
  labelStyle: string;
  errorStyle: string;
}

const BasicInfoSection: React.FC<BasicInfoSectionProps> = ({
  inputStyle,
  fieldGroupStyle,
  labelStyle,
  errorStyle,
}) => {
  return (
    <div className="space-y-4">
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Tag Number *</label>
        <Field
          name="tagNumber"
          placeholder="Enter tag number"
          className={inputStyle}
        />
        <ErrorMessage name="tagNumber" component="div" className={errorStyle} />
      </div>
      
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Name</label>
        <Field
          name="name"
          placeholder="Enter name"
          className={inputStyle}
        />
        <ErrorMessage name="name" component="div" className={errorStyle} />
      </div>
      
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Sex *</label>
        <Field
          as="select"
          name="sex"
          className={inputStyle}
        >
          <option value="">Select sex</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </Field>
        <ErrorMessage name="sex" component="div" className={errorStyle} />
      </div>
      
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Date of Birth *</label>
        <Field
          type="date"
          name="dateOfBirth"
          className={inputStyle}
        />
        <ErrorMessage name="dateOfBirth" component="div" className={errorStyle} />
      </div>
      
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Status</label>
        <Field
          as="select"
          name="status"
          className={inputStyle}
        >
          <option value="Active">Active</option>
          <option value="Sold">Sold</option>
          <option value="Deceased">Deceased</option>
          <option value="Cull">Cull</option>
        </Field>
        <ErrorMessage name="status" component="div" className={errorStyle} />
      </div>
      
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Classification</label>
        <Field
          as="select"
          name="classification"
          className={inputStyle}
        >
          <option value="">No Classification</option>
          <option value="CALF">Calf</option>
          <option value="STOCKER">Stocker</option>
          <option value="FEEDER">Feeder</option>
          <option value="OTHER">Other</option>
        </Field>
        <ErrorMessage name="classification" component="div" className={errorStyle} />
      </div>
      
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Notes</label>
        <Field
          as="textarea"
          name="notes"
          placeholder="Enter any notes"
          className={`${inputStyle} h-20`}
        />
        <ErrorMessage name="notes" component="div" className={errorStyle} />
      </div>
      
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Image URL</label>
        <Field
          name="imageUrl"
          placeholder="https://example.com/image.jpg"
          className={inputStyle}
        />
        <ErrorMessage name="imageUrl" component="div" className={errorStyle} />
      </div>
    </div>
  );
};

export default BasicInfoSection;
