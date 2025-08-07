import React, { useState, useEffect } from 'react';
import { Formik, Form, Field, ErrorMessage, FormikHelpers } from 'formik';
import * as Yup from 'yup';
import ModalRightScreen from 'components/shared/ModalRightScreen';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import dynamic from 'next/dynamic';

// Dynamically import with no SSR to prevent crashes
const VoiceTextArea = dynamic(
  () => import('../../components/shared/VoiceTextArea'),
  { ssr: false }
);

export interface MedicationFormValues {
  name: string;
  type: string;
  dosageForm: string;
  dosageInstructions: string;
  withdrawalPeriod?: string;
  supplier?: string;
  inventory?: string;
  purchaseDate?: string;
  expirationDate?: string;
  notes?: string;
}

interface MedicationFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: MedicationFormValues, helpers: FormikHelpers<MedicationFormValues>) => Promise<void>;
  editId: string | null;
  initialValues: MedicationFormValues;
}

const medicationValidationSchema = Yup.object().shape({
  name: Yup.string().required('Medication name is required'),
  type: Yup.string().required('Medication type is required'),
  dosageForm: Yup.string().required('Dosage form is required'),
  dosageInstructions: Yup.string().required('Dosage instructions are required'),
  withdrawalPeriod: Yup.string(),
  supplier: Yup.string(),
  inventory: Yup.number().positive('Inventory must be a positive number'),
  purchaseDate: Yup.date(),
  expirationDate: Yup.date(),
  notes: Yup.string(),
});

const MedicationFormModal: React.FC<MedicationFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editId,
  initialValues,
}) => {
  // Add client-side detection to prevent SSR issues
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  // Common styles
  const labelStyle = "text-sm font-medium mb-1 block text-headerColor";
  const inputStyle = "w-full p-2 h-10 border border-borderColor rounded-md bg-backgroundColor dark:bg-surfaceColor text-textColor dark:text-textColor focus:outline-none focus:ring-2 focus:ring-opacity-50";
  const errorStyle = "text-red-500 text-xs mt-1";
  const fieldGroupStyle = "relative";

  return (
    <ModalRightScreen isOpen={isOpen} onClose={onClose} width="md:w-1/3 w-full">
      <ModalRightScreen.Header>
        <ModalRightScreen.Title>
          {editId ? 'Edit Medication' : 'Add New Medication'}
        </ModalRightScreen.Title>
        <ModalRightScreen.Subtitle>
          {editId ? 'Update medication details' : 'Add a new medication to your inventory'}
        </ModalRightScreen.Subtitle>
      </ModalRightScreen.Header>
      
      <ModalRightScreen.Content>
        <Formik
          initialValues={initialValues}
          validationSchema={medicationValidationSchema}
          enableReinitialize
          onSubmit={onSubmit}
        >
          {({ isSubmitting }) => (
            <Form className="flex flex-col gap-4 pb-20">
              <div className={fieldGroupStyle}>
                <label htmlFor="name" className={labelStyle}>Name *</label>
                <Field
                  id="name"
                  name="name"
                  placeholder="Enter medication name"
                  className={inputStyle}
                />
                <ErrorMessage name="name" component="div" className={errorStyle} />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="type" className={labelStyle}>Type *</label>
                <Field
                  as="select"
                  id="type"
                  name="type"
                  className={inputStyle}
                >
                  <option value="">Select medication type</option>
                  <option value="Vaccine">Vaccine</option>
                  <option value="Antibiotic">Antibiotic</option>
                  <option value="Parasite Control">Parasite Control</option>
                  <option value="Anti-inflammatory">Anti-inflammatory</option>
                  <option value="Pain Relief">Pain Relief</option>
                  <option value="Vitamin/Mineral">Vitamin/Mineral</option>
                  <option value="Other">Other</option>
                </Field>
                <ErrorMessage name="type" component="div" className={errorStyle} />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="dosageForm" className={labelStyle}>Dosage Form *</label>
                <Field
                  as="select"
                  id="dosageForm"
                  name="dosageForm"
                  className={inputStyle}
                >
                  <option value="">Select dosage form</option>
                  <option value="Injectable">Injectable</option>
                  <option value="Oral">Oral</option>
                  <option value="Topical">Topical</option>
                  <option value="Pour-on">Pour-on</option>
                  <option value="Feed Additive">Feed Additive</option>
                  <option value="Water Additive">Water Additive</option>
                  <option value="Other">Other</option>
                </Field>
                <ErrorMessage name="dosageForm" component="div" className={errorStyle} />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="dosageInstructions" className={labelStyle}>Dosage Instructions *</label>
                {isClient ? (
                  <VoiceTextArea
                    name="dosageInstructions"
                    placeholder="Enter dosage instructions"
                    rows={3}
                  />
                ) : (
                  <Field
                    as="textarea"
                    id="dosageInstructions"
                    name="dosageInstructions"
                    placeholder="Enter dosage instructions"
                    className={`${inputStyle} h-20`}
                  />
                )}
                <ErrorMessage name="dosageInstructions" component="div" className={errorStyle} />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="withdrawalPeriod" className={labelStyle}>Withdrawal Period</label>
                <Field
                  id="withdrawalPeriod"
                  name="withdrawalPeriod"
                  placeholder="E.g., 30 days for meat, 48 hours for milk"
                  className={inputStyle}
                />
                <ErrorMessage name="withdrawalPeriod" component="div" className={errorStyle} />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="supplier" className={labelStyle}>Supplier</label>
                <Field
                  id="supplier"
                  name="supplier"
                  placeholder="Enter supplier name"
                  className={inputStyle}
                />
                <ErrorMessage name="supplier" component="div" className={errorStyle} />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="inventory" className={labelStyle}>Inventory</label>
                <Field
                  type="number"
                  id="inventory"
                  name="inventory"
                  placeholder="0"
                  step="1"
                  min="0"
                  className={inputStyle}
                />
                <ErrorMessage name="inventory" component="div" className={errorStyle} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={fieldGroupStyle}>
                  <label htmlFor="purchaseDate" className={labelStyle}>Purchase Date</label>
                  <Field
                    type="date"
                    id="purchaseDate"
                    name="purchaseDate"
                    className={inputStyle}
                  />
                  <ErrorMessage name="purchaseDate" component="div" className={errorStyle} />
                </div>

                <div className={fieldGroupStyle}>
                  <label htmlFor="expirationDate" className={labelStyle}>Expiration Date</label>
                  <Field
                    type="date"
                    id="expirationDate"
                    name="expirationDate"
                    className={inputStyle}
                  />
                  <ErrorMessage name="expirationDate" component="div" className={errorStyle} />
                </div>
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="notes" className={labelStyle}>Notes</label>
                {isClient ? (
                  <VoiceTextArea
                    name="notes"
                    placeholder="Enter any additional notes"
                    rows={3}
                  />
                ) : (
                  <Field
                    as="textarea"
                    id="notes"
                    name="notes"
                    placeholder="Enter any additional notes"
                    className={`${inputStyle} h-20`}
                  />
                )}
                <ErrorMessage name="notes" component="div" className={errorStyle} />
              </div>
              
              <ModalRightScreen.Footer className="mt-6 border-t pt-4 border-borderColor fixed bottom-0 right-0 bg-white dark:bg-surfaceColor w-full md:w-1/3 px-4">
                <ButtonFromTheme
                  type="button"
                  outline
                  onClick={onClose}
                  className="flex-1"
                >
                  Cancel
                </ButtonFromTheme>
                
                <ButtonFromTheme
                  type="submit"
                  disabled={isSubmitting}
                  loading={isSubmitting}
                  className="flex-1"
                >
                  {editId ? 'Update Medication' : 'Add Medication'}
                </ButtonFromTheme>
              </ModalRightScreen.Footer>
            </Form>
          )}
        </Formik>
      </ModalRightScreen.Content>
    </ModalRightScreen>
  );
};

export default MedicationFormModal;
