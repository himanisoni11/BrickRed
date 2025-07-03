import React from 'react';
import { Formik, Form, Field, ErrorMessage, FormikHelpers } from 'formik';
import * as Yup from 'yup';
import ModalRightScreen from 'components/shared/ModalRightScreen';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import { Animal } from 'hooks/herdManagement/useAnimals';

export interface WeightRecordFormValues {
  animalId: string;
  date: string;
  weight: string;
  notes?: string;
  recordType: string;
}

interface WeightRecordFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: WeightRecordFormValues, helpers: FormikHelpers<WeightRecordFormValues>) => Promise<void>;
  editId: string | null;
  initialValues: WeightRecordFormValues;
  animals: Animal[];
}

const weightRecordValidationSchema = Yup.object().shape({
  animalId: Yup.string().required('Animal is required'),
  date: Yup.date().required('Date is required'),
  weight: Yup.number().required('Weight is required').positive('Weight must be positive'),
  recordType: Yup.string().required('Record type is required'),
  notes: Yup.string(),
});

const WeightRecordFormModal: React.FC<WeightRecordFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editId,
  initialValues,
  animals,
}) => {
  // Common styles
  const labelStyle = "text-sm font-medium mb-1 block text-headerColor";
  const inputStyle = "w-full p-2 h-10 border border-borderColor rounded-md bg-backgroundColor dark:bg-surfaceColor text-textColor dark:text-textColor focus:outline-none focus:ring-2 focus:ring-opacity-50";
  const errorStyle = "text-red-500 text-xs mt-1";
  const fieldGroupStyle = "relative";

  return (
    <ModalRightScreen isOpen={isOpen} onClose={onClose} width="md:w-1/3 w-full">
      <ModalRightScreen.Header>
        <ModalRightScreen.Title>
          {editId ? 'Edit Weight Record' : 'Add Weight Record'}
        </ModalRightScreen.Title>
        <ModalRightScreen.Subtitle>
          {editId ? 'Update the weight record details' : 'Add a new weight record for an animal'}
        </ModalRightScreen.Subtitle>
      </ModalRightScreen.Header>
      
      <ModalRightScreen.Content>
        <Formik
          initialValues={initialValues}
          validationSchema={weightRecordValidationSchema}
          enableReinitialize
          onSubmit={onSubmit}
        >
          {({ isSubmitting }) => (
            <Form className="flex flex-col gap-4 pb-20">
              <div className={fieldGroupStyle}>
                <label htmlFor="animalId" className={labelStyle}>Animal *</label>
                <Field
                  as="select"
                  id="animalId"
                  name="animalId"
                  className={inputStyle}
                >
                  <option value="">Select an animal</option>
                  {animals.map(animal => (
                    <option key={animal.id} value={animal.id}>
                      {animal.tagNumber} {animal.name ? `(${animal.name})` : ''}
                    </option>
                  ))}
                </Field>
                <ErrorMessage name="animalId" component="div" className={errorStyle} />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="recordType" className={labelStyle}>Record Type *</label>
                <Field
                  as="select"
                  id="recordType"
                  name="recordType"
                  className={inputStyle}
                >
                  <option value="">Select record type</option>
                  <option value="Birth">Birth Weight</option>
                  <option value="Weaning">Weaning Weight</option>
                  <option value="Yearling">Yearling Weight</option>
                  <option value="Standard">Standard Weight</option>
                </Field>
                <ErrorMessage name="recordType" component="div" className={errorStyle} />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="date" className={labelStyle}>Date *</label>
                <Field
                  type="date"
                  id="date"
                  name="date"
                  className={inputStyle}
                />
                <ErrorMessage name="date" component="div" className={errorStyle} />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="weight" className={labelStyle}>Weight (lbs) *</label>
                <Field
                  type="number"
                  id="weight"
                  name="weight"
                  placeholder="0.0"
                  step="0.1"
                  min="0"
                  className={inputStyle}
                />
                <ErrorMessage name="weight" component="div" className={errorStyle} />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="notes" className={labelStyle}>Notes</label>
                <Field
                  as="textarea"
                  id="notes"
                  name="notes"
                  placeholder="Enter any notes"
                  className={`${inputStyle} h-20`}
                />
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

export default WeightRecordFormModal;
