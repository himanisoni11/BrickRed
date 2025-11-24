import React, { useState, useEffect } from 'react';
import { Formik, Form, Field, ErrorMessage, FormikHelpers } from 'formik';
import * as Yup from 'yup';
import ModalRightScreen from 'components/shared/ModalRightScreen';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import { useAllLocationZones } from '@/components/teamDashboard/liveMonitoring/hooks';
import dynamic from 'next/dynamic';

// Dynamically import with no SSR to prevent crashes
const VoiceTextArea = dynamic(
  () => import('../../components/shared/VoiceTextArea'),
  { ssr: false }
);

export interface PastureFormValues {
  zoneId: string;
  name: string;
  description?: string;
  acreage?: string;
  location?: string;
  currentCapacity?: string;
  maxCapacity?: string;
  notes?: string;
}

interface PastureFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: PastureFormValues, helpers: FormikHelpers<PastureFormValues>) => Promise<void>;
  editId: string | null;
  initialValues: PastureFormValues;
}

const pastureValidationSchema = Yup.object().shape({
  name: Yup.string().required('Pasture name is required'),
  description: Yup.string(),
  acreage: Yup.number().positive('Acreage must be a positive number'),
  location: Yup.string(),
  currentCapacity: Yup.number().integer('Capacity must be a whole number'),
  maxCapacity: Yup.number().integer('Capacity must be a whole number'),
  notes: Yup.string(),
});

const PastureFormModal: React.FC<PastureFormModalProps> = ({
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

  // Get all zones for zone dropdown
  const { query } = typeof window !== 'undefined' ? require('next/router').useRouter() : { query: {} };
  const slug = query?.slug as string || '';
  const { allZones = [] } = useAllLocationZones(slug);

  return (
    <ModalRightScreen isOpen={isOpen} onClose={onClose} width="md:w-1/3 w-full">
      <ModalRightScreen.Header>
        <ModalRightScreen.Title>
          {editId ? 'Edit Pasture' : 'Add New Pasture'}
        </ModalRightScreen.Title>
        <ModalRightScreen.Subtitle>
          {editId ? 'Update pasture details' : 'Create a new pasture for your animals'}
        </ModalRightScreen.Subtitle>
      </ModalRightScreen.Header>
      
      <ModalRightScreen.Content>
        <Formik
          initialValues={initialValues}
          validationSchema={pastureValidationSchema}
          enableReinitialize
          onSubmit={onSubmit}
        >
          {({ isSubmitting, values, setFieldValue }) => (
            <Form className="flex flex-col gap-4 pb-20">
              <div className={fieldGroupStyle}>
                <label htmlFor="name" className={labelStyle}>Name *</label>
                <Field
                  id="name"
                  name="name"
                  placeholder="Enter pasture name"
                  className={inputStyle}
                />
                <ErrorMessage name="name" component="div" className={errorStyle} />
              </div>

              <div className={fieldGroupStyle}>
                <label htmlFor="description" className={labelStyle}>Description</label>
                {isClient ? (
                  <VoiceTextArea
                    name="description"
                    placeholder="Enter description"
                    rows={3}
                  />
                ) : (
                  <Field
                    as="textarea"
                    id="description"
                    name="description"
                    placeholder="Enter description"
                    className={`${inputStyle} h-20`}
                  />
                )}
                <ErrorMessage name="description" component="div" className={errorStyle} />
              </div>
              
              {/* Zone dropdown */}
              <div className={fieldGroupStyle}>
                <label htmlFor="zoneId" className={labelStyle}>Assign to Zone</label>
                <Field
                  as="select"
                  id="zoneId"
                  name="zoneId"
                  className={inputStyle}
                  value={values.zoneId || ''}
                  onChange={e => setFieldValue('zoneId', e.target.value)}
                >
                  <option value="">No Zone</option>
                  {allZones.map((zone: any) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.name}
                    </option>
                  ))}
                </Field>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={fieldGroupStyle}>
                  <label htmlFor="acreage" className={labelStyle}>Acreage</label>
                  <Field
                    type="number"
                    id="acreage"
                    name="acreage"
                    placeholder="0.0"
                    step="0.1"
                    min="0"
                    className={inputStyle}
                  />
                  <ErrorMessage name="acreage" component="div" className={errorStyle} />
                </div>

                <div className={fieldGroupStyle}>
                  <label htmlFor="location" className={labelStyle}>Location</label>
                  <Field
                    id="location"
                    name="location"
                    placeholder="Enter location"
                    className={inputStyle}
                  />
                  <ErrorMessage name="location" component="div" className={errorStyle} />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={fieldGroupStyle}>
                  <label htmlFor="currentCapacity" className={labelStyle}>Current Capacity</label>
                  <Field
                    type="number"
                    id="currentCapacity"
                    name="currentCapacity"
                    placeholder="0"
                    step="1"
                    min="0"
                    className={inputStyle}
                  />
                  <ErrorMessage name="currentCapacity" component="div" className={errorStyle} />
                </div>

                <div className={fieldGroupStyle}>
                  <label htmlFor="maxCapacity" className={labelStyle}>Maximum Capacity</label>
                  <Field
                    type="number"
                    id="maxCapacity"
                    name="maxCapacity"
                    placeholder="0"
                    step="1"
                    min="0"
                    className={inputStyle}
                  />
                  <ErrorMessage name="maxCapacity" component="div" className={errorStyle} />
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
                  {editId ? 'Update Pasture' : 'Add Pasture'}
                </ButtonFromTheme>
              </ModalRightScreen.Footer>
            </Form>
          )}
        </Formik>
      </ModalRightScreen.Content>
    </ModalRightScreen>
  );
};

export default PastureFormModal;
