import React from 'react';
import { Formik, Form, Field, ErrorMessage, FormikHelpers } from 'formik';
import * as Yup from 'yup';
import ModalRightScreen from 'components/shared/ModalRightScreen';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';

export interface BreedFormValues {
  name: string;
  description?: string;
}

interface BreedFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: BreedFormValues, helpers: FormikHelpers<BreedFormValues>) => Promise<void>;
}

const breedValidationSchema = Yup.object().shape({
  name: Yup.string().required('Breed name is required'),
  description: Yup.string(),
});

const BreedFormModal: React.FC<BreedFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const initialValues: BreedFormValues = {
    name: '',
    description: '',
  };

  // Common styles
  const labelStyle = "text-sm font-medium mb-1 block text-headerColor";
  const inputStyle = "w-full p-2 h-10 border border-borderColor rounded-md bg-backgroundColor dark:bg-surfaceColor text-textColor dark:text-textColor focus:outline-none focus:ring-2 focus:ring-opacity-50";
  const errorStyle = "text-red-500 text-xs mt-1";

  return (
    <ModalRightScreen isOpen={isOpen} onClose={onClose} width="md:w-1/3 w-full">
      <ModalRightScreen.Header>
        <ModalRightScreen.Title>
          Add New Breed
        </ModalRightScreen.Title>
        <ModalRightScreen.Subtitle>
          Add a new breed to your collection
        </ModalRightScreen.Subtitle>
      </ModalRightScreen.Header>
      
      <ModalRightScreen.Content>
        <Formik
          initialValues={initialValues}
          validationSchema={breedValidationSchema}
          onSubmit={onSubmit}
        >
          {({ isSubmitting }) => (
            <Form className="flex flex-col gap-4 pb-20">
              <div className="relative">
                <label htmlFor="name" className={labelStyle}>Name *</label>
                <Field
                  id="name"
                  name="name"
                  placeholder="Enter breed name"
                  className={inputStyle}
                />
                <ErrorMessage name="name" component="div" className={errorStyle} />
              </div>

              <div className="relative">
                <label htmlFor="description" className={labelStyle}>Description</label>
                <Field
                  as="textarea"
                  id="description"
                  name="description"
                  placeholder="Enter breed description (optional)"
                  className={`${inputStyle} h-24`}
                />
                <ErrorMessage name="description" component="div" className={errorStyle} />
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
                  Add Breed
                </ButtonFromTheme>
              </ModalRightScreen.Footer>
            </Form>
          )}
        </Formik>
      </ModalRightScreen.Content>
    </ModalRightScreen>
  );
};

export default BreedFormModal;
