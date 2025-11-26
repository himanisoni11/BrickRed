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

export interface BreedingRecordFormValues {
  cowId: string;
  sireId: string;
  breedingDate: string;
  breedingType: string;
  pregnancyCheckDate?: string;
  pregnancyStatus?: string;
  expectedCalvingDate?: string;
  calvingDate?: string;
  calfId?: string;
  notes?: string;
}

interface BreedingRecordFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (
    values: BreedingRecordFormValues,
    helpers: FormikHelpers<BreedingRecordFormValues>
  ) => Promise<void>;
  editId: string | null;
  initialValues: BreedingRecordFormValues;
  animals: AnimalHM[];
}

const breedingRecordValidationSchema = Yup.object().shape({
  cowId: Yup.string().required('Female animal is required'),
  sireId: Yup.string().required('Male animal is required'),
  breedingDate: Yup.date().required('Breeding date is required'),
  breedingType: Yup.string().required('Breeding type is required'),
  pregnancyCheckDate: Yup.date(),
  pregnancyStatus: Yup.string(),
  expectedCalvingDate: Yup.date(),
  calvingDate: Yup.date(),
  calfId: Yup.string(),
  notes: Yup.string(),
});

const BreedingRecordFormModal: React.FC<BreedingRecordFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editId,
  initialValues,
  animals,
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

  // Filter animals by sex
  const femaleAnimals = animals.filter((animal) => animal.sex === 'Female');
  const maleAnimals = animals.filter((animal) => animal.sex === 'Male');

  return (
    <ModalRightScreen isOpen={isOpen} onClose={onClose} width="md:w-2/5 w-full">
      <ModalRightScreen.Header>
        <ModalRightScreen.Title>
          {editId ? 'Edit Breeding Record' : 'Add Breeding Record'}
        </ModalRightScreen.Title>
        <ModalRightScreen.Subtitle>
          {editId
            ? 'Update the breeding record details'
            : 'Record a new breeding event'}
        </ModalRightScreen.Subtitle>
      </ModalRightScreen.Header>

      <ModalRightScreen.Content>
        <Formik
          initialValues={initialValues}
          validationSchema={breedingRecordValidationSchema}
          enableReinitialize
          onSubmit={onSubmit}
        >
          {({ isSubmitting, values }) => (
            <Form className="flex flex-col gap-4 pb-20">
              <div className={fieldGroupStyle}>
                <label htmlFor="cowId" className={labelStyle}>
                  Female Animal (Dam) *
                </label>
                <Field
                  as="select"
                  id="cowId"
                  name="cowId"
                  className={inputStyle}
                >
                  <option value="">Select female animal</option>
                  {femaleAnimals.map((animal) => (
                    <option key={animal.id} value={animal.id}>
                      {animal.tagNumber} {animal.name ? `(${animal.name})` : ''}
                    </option>
                  ))}
                </Field>
                <ErrorMessage
                  name="cowId"
                  component="div"
                  className={errorStyle}
                />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="sireId" className={labelStyle}>
                  Male Animal (Sire) *
                </label>
                <Field
                  as="select"
                  id="sireId"
                  name="sireId"
                  className={inputStyle}
                >
                  <option value="">Select male animal</option>
                  {maleAnimals.map((animal) => (
                    <option key={animal.id} value={animal.id}>
                      {animal.tagNumber} {animal.name ? `(${animal.name})` : ''}
                    </option>
                  ))}
                </Field>
                <ErrorMessage
                  name="sireId"
                  component="div"
                  className={errorStyle}
                />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="breedingDate" className={labelStyle}>
                  Breeding Date *
                </label>
                <Field
                  type="date"
                  id="breedingDate"
                  name="breedingDate"
                  className={inputStyle}
                />
                <ErrorMessage
                  name="breedingDate"
                  component="div"
                  className={errorStyle}
                />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="breedingType" className={labelStyle}>
                  Breeding Type *
                </label>
                <Field
                  as="select"
                  id="breedingType"
                  name="breedingType"
                  className={inputStyle}
                >
                  <option value="">Select breeding type</option>
                  <option value="Natural">Natural</option>
                  <option value="AI">Artificial Insemination</option>
                  <option value="ET">Embryo Transfer</option>
                </Field>
                <ErrorMessage
                  name="breedingType"
                  component="div"
                  className={errorStyle}
                />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="pregnancyCheckDate" className={labelStyle}>
                  Pregnancy Check Date
                </label>
                <Field
                  type="date"
                  id="pregnancyCheckDate"
                  name="pregnancyCheckDate"
                  className={inputStyle}
                />
                <ErrorMessage
                  name="pregnancyCheckDate"
                  component="div"
                  className={errorStyle}
                />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="pregnancyStatus" className={labelStyle}>
                  Pregnancy Status
                </label>
                <Field
                  as="select"
                  id="pregnancyStatus"
                  name="pregnancyStatus"
                  className={inputStyle}
                >
                  <option value="">Select status (if known)</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Open">Open (Not Pregnant)</option>
                  <option value="Suspected">Suspected</option>
                  <option value="Recheck">Needs Recheck</option>
                </Field>
                <ErrorMessage
                  name="pregnancyStatus"
                  component="div"
                  className={errorStyle}
                />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="expectedCalvingDate" className={labelStyle}>
                  Expected Calving Date
                </label>
                <Field
                  type="date"
                  id="expectedCalvingDate"
                  name="expectedCalvingDate"
                  className={inputStyle}
                />
                <ErrorMessage
                  name="expectedCalvingDate"
                  component="div"
                  className={errorStyle}
                />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="calvingDate" className={labelStyle}>
                  Actual Calving Date
                </label>
                <Field
                  type="date"
                  id="calvingDate"
                  name="calvingDate"
                  className={inputStyle}
                />
                <ErrorMessage
                  name="calvingDate"
                  component="div"
                  className={errorStyle}
                />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="calfId" className={labelStyle}>
                  Calf
                </label>
                <Field
                  as="select"
                  id="calfId"
                  name="calfId"
                  className={inputStyle}
                >
                  <option value="">Select calf (if born)</option>
                  {animals.map((animal) => (
                    <option key={animal.id} value={animal.id}>
                      {animal.tagNumber} {animal.name ? `(${animal.name})` : ''}
                    </option>
                  ))}
                </Field>
                <ErrorMessage
                  name="calfId"
                  component="div"
                  className={errorStyle}
                />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="notes" className={labelStyle}>
                  Notes
                </label>
                {isClient ? (
                  <VoiceTextArea
                    name="notes"
                    placeholder="Enter any notes"
                    rows={3}
                  />
                ) : (
                  <Field
                    as="textarea"
                    id="notes"
                    name="notes"
                    placeholder="Enter any notes"
                    className={`${inputStyle} h-20`}
                  />
                )}
                <ErrorMessage
                  name="notes"
                  component="div"
                  className={errorStyle}
                />
              </div>

              <ModalRightScreen.Footer className="mt-6 border-t pt-4 border-borderColor fixed bottom-0 right-0 bg-white dark:bg-surfaceColor w-full md:w-2/5 px-4">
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

export default BreedingRecordFormModal;
