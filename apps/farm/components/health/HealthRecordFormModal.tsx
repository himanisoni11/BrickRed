import React, { useState, useEffect } from 'react';
import { Formik, Form, Field, ErrorMessage, FormikHelpers } from 'formik';
import * as Yup from 'yup';
import { ModalRightScreen } from '@saas-monorepo/ui';
import { ButtonFromTheme } from '@saas-monorepo/ui';
import { AnimalHM } from '@saas-monorepo/core';
import dynamic from 'next/dynamic';

// Dynamically import with no SSR to prevent crashes
const VoiceTextArea = dynamic(
  () => import('../../components/shared/VoiceTextArea'),
  { ssr: false }
);

export interface HealthRecordFormValues {
  animalId: string;
  date: string;
  recordType: string;
  description: string;
  treatmentGiven?: string;
  medication?: string;
  dosage?: string;
  performedBy?: string;
  outcome?: string;
  followUpDate?: string;
  notes?: string;
}

interface HealthRecordFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (
    values: HealthRecordFormValues,
    helpers: FormikHelpers<HealthRecordFormValues>
  ) => Promise<void>;
  editId: string | null;
  initialValues: HealthRecordFormValues;
  animals: AnimalHM[];
  medications: any[];
}

const healthRecordValidationSchema = Yup.object().shape({
  animalId: Yup.string().required('Animal is required'),
  date: Yup.date().required('Date is required'),
  recordType: Yup.string().required('Record type is required'),
  description: Yup.string(),
  treatmentGiven: Yup.string(),
  medication: Yup.string(),
  dosage: Yup.string(),
  performedBy: Yup.string(),
  outcome: Yup.string(),
  followUpDate: Yup.date(),
  notes: Yup.string(),
});

const HealthRecordFormModal: React.FC<HealthRecordFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editId,
  initialValues,
  animals,
  medications,
}) => {
  // Add client-side detection to prevent SSR issues
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Common styles
  const labelStyle = 'text-sm font-medium mb-1 block text-headerColor';
  const inputStyle =
    'w-full p-2 h-10 border border-borderColor rounded-md bg-backgroundColor dark:bg-surfaceColor text-textColor dark:text-textColor focus:outline-none focus:ring-2 focus:ring-opacity-50';
  const errorStyle = 'text-red-500 text-xs mt-1';
  const fieldGroupStyle = 'relative';

  return (
    <ModalRightScreen isOpen={isOpen} onClose={onClose} width="md:w-1/2 w-full">
      <ModalRightScreen.Header>
        <ModalRightScreen.Title>
          {editId ? 'Edit Health Record' : 'Add Health Record'}
        </ModalRightScreen.Title>
        <ModalRightScreen.Subtitle>
          {editId
            ? 'Update the health record details'
            : 'Add a new health record for an animal'}
        </ModalRightScreen.Subtitle>
      </ModalRightScreen.Header>

      <ModalRightScreen.Content>
        <Formik
          initialValues={initialValues}
          validationSchema={healthRecordValidationSchema}
          enableReinitialize
          onSubmit={onSubmit}
        >
          {({ isSubmitting }) => (
            <Form className="flex flex-col gap-4 pb-20">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={fieldGroupStyle}>
                  <label htmlFor="animalId" className={labelStyle}>
                    Animal *
                  </label>
                  <Field
                    as="select"
                    id="animalId"
                    name="animalId"
                    className={inputStyle}
                  >
                    <option value="">Select an animal</option>
                    {animals.map((animal) => (
                      <option key={animal.id} value={animal.id}>
                        {animal.tagNumber}{' '}
                        {animal.name ? `(${animal.name})` : ''}
                      </option>
                    ))}
                  </Field>
                  <ErrorMessage
                    name="animalId"
                    component="div"
                    className={errorStyle}
                  />
                </div>

                <div className={fieldGroupStyle}>
                  <label htmlFor="date" className={labelStyle}>
                    Date *
                  </label>
                  <Field
                    type="date"
                    id="date"
                    name="date"
                    className={inputStyle}
                  />
                  <ErrorMessage
                    name="date"
                    component="div"
                    className={errorStyle}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={fieldGroupStyle}>
                  <label htmlFor="recordType" className={labelStyle}>
                    Record Type *
                  </label>
                  <Field
                    as="select"
                    id="recordType"
                    name="recordType"
                    className={inputStyle}
                  >
                    <option value="">Select record type</option>
                    <option value="Vaccination">Vaccination</option>
                    <option value="Treatment">Treatment</option>
                    <option value="Illness">Illness</option>
                    <option value="Injury">Injury</option>
                    <option value="Procedure">Procedure</option>
                  </Field>
                  <ErrorMessage
                    name="recordType"
                    component="div"
                    className={errorStyle}
                  />
                </div>

                <div className={fieldGroupStyle}>
                  <label htmlFor="performedBy" className={labelStyle}>
                    Performed By
                  </label>
                  <Field
                    type="text"
                    id="performedBy"
                    name="performedBy"
                    placeholder="Enter name of vet/staff"
                    className={inputStyle}
                  />
                  <ErrorMessage
                    name="performedBy"
                    component="div"
                    className={errorStyle}
                  />
                </div>
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="description" className={labelStyle}>
                  Description
                </label>
                {isClient ? (
                  <VoiceTextArea
                    name="description"
                    placeholder="Describe the health issue or procedure"
                    rows={3}
                  />
                ) : (
                  <Field
                    as="textarea"
                    id="description"
                    name="description"
                    placeholder="Describe the health issue or procedure"
                    className={`${inputStyle} h-20`}
                  />
                )}
                <ErrorMessage
                  name="description"
                  component="div"
                  className={errorStyle}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={fieldGroupStyle}>
                  <label htmlFor="treatmentGiven" className={labelStyle}>
                    Treatment Given
                  </label>
                  <Field
                    type="text"
                    id="treatmentGiven"
                    name="treatmentGiven"
                    placeholder="Enter treatment provided"
                    className={inputStyle}
                  />
                  <ErrorMessage
                    name="treatmentGiven"
                    component="div"
                    className={errorStyle}
                  />
                </div>

                <div className={fieldGroupStyle}>
                  <label htmlFor="medication" className={labelStyle}>
                    Medication
                  </label>
                  <Field
                    as="select"
                    id="medication"
                    name="medication"
                    className={inputStyle}
                  >
                    <option value="">Select medication (optional)</option>
                    {medications.map((med) => (
                      <option key={med.id} value={med.id}>
                        {med.name}
                      </option>
                    ))}
                  </Field>
                  <ErrorMessage
                    name="medication"
                    component="div"
                    className={errorStyle}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={fieldGroupStyle}>
                  <label htmlFor="dosage" className={labelStyle}>
                    Dosage
                  </label>
                  <Field
                    type="text"
                    id="dosage"
                    name="dosage"
                    placeholder="Enter medication dosage"
                    className={inputStyle}
                  />
                  <ErrorMessage
                    name="dosage"
                    component="div"
                    className={errorStyle}
                  />
                </div>

                <div className={fieldGroupStyle}>
                  <label htmlFor="outcome" className={labelStyle}>
                    Outcome
                  </label>
                  <Field
                    as="select"
                    id="outcome"
                    name="outcome"
                    className={inputStyle}
                  >
                    <option value="">Select outcome (optional)</option>
                    <option value="Recovered">Recovered</option>
                    <option value="Improving">Improving</option>
                    <option value="No Change">No Change</option>
                    <option value="Deteriorating">Deteriorating</option>
                    <option value="Deceased">Deceased</option>
                  </Field>
                  <ErrorMessage
                    name="outcome"
                    component="div"
                    className={errorStyle}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={fieldGroupStyle}>
                  <label htmlFor="followUpDate" className={labelStyle}>
                    Follow-up Date
                  </label>
                  <Field
                    type="date"
                    id="followUpDate"
                    name="followUpDate"
                    className={inputStyle}
                  />
                  <ErrorMessage
                    name="followUpDate"
                    component="div"
                    className={errorStyle}
                  />
                </div>

                <div className={fieldGroupStyle}>
                  <label htmlFor="notes" className={labelStyle}>
                    Additional Notes
                  </label>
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
                  <ErrorMessage
                    name="notes"
                    component="div"
                    className={errorStyle}
                  />
                </div>
              </div>

              <ModalRightScreen.Footer className="mt-6 border-t pt-4 border-borderColor fixed bottom-0 right-0 bg-white dark:bg-surfaceColor w-full md:w-1/2 px-4">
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
                  {editId ? 'Update Record' : 'Add Record'}
                </ButtonFromTheme>
              </ModalRightScreen.Footer>
            </Form>
          )}
        </Formik>
      </ModalRightScreen.Content>
    </ModalRightScreen>
  );
};

export default HealthRecordFormModal;
