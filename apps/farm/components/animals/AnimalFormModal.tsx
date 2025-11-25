import React, { useState } from 'react';
import { Formik, Form, FormikHelpers } from 'formik';
import { Animal } from '@saas-monorepo/core';
import BasicInfoSection from './formSections/BasicInfoSection';
import RelationshipsSection from './formSections/RelationshipsSection';
import FinancialDetailsSection from './formSections/FinancialDetailsSection';
import WeightRecordsSection from './formSections/WeightRecordsSection';

// Import the AnimalFormValues and validation schema
import { AnimalFormValues, animalValidationSchema } from '../../types/animalTypes';
import ModalRightScreenWithContext from '../shared/ModalRightScreen';
import ButtonFromTheme from '../shared/ButtonFromTheme';

interface AnimalFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editId: string | null;
  initialValues: AnimalFormValues;
  onSubmit: (values: AnimalFormValues, helpers: FormikHelpers<AnimalFormValues>) => Promise<void>;
  breeds: any[];
  herds: any[];
  pastures: any[];
  breedsLoading: boolean;
  herdsLoading: boolean;
  pasturesLoading: boolean;
  animals: Animal[];
}

const AnimalFormModal: React.FC<AnimalFormModalProps> = ({
  isOpen,
  onClose,
  editId,
  initialValues,
  onSubmit,
  breeds,
  herds,
  pastures,
  breedsLoading,
  herdsLoading,
  pasturesLoading,
  animals,
}) => {
  // State to track which sections are expanded
  const [expandedSections, setExpandedSections] = useState({
    basic: true,
    relationships: false,
    financial: false,
    weights: false
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Common styles
  const sectionStyle = "border-b border-borderColor pb-4";
  const sectionHeaderStyle = "flex justify-between items-center cursor-pointer py-3";
  const sectionTitleStyle = "text-lg font-medium text-headerColor";
  const inputGroupStyle = "space-y-4";
  const fieldGroupStyle = "relative";
  const labelStyle = "text-sm font-medium mb-1 block text-headerColor";
  const inputStyle = "w-full p-2 h-10 border border-borderColor rounded-md bg-backgroundColor dark:bg-surfaceColor text-textColor dark:text-textColor focus:outline-none focus:ring-2 focus:ring-opacity-50";
  const errorStyle = "text-red-500 text-xs mt-1";

  // Filter animals for parent selection (exclude current animal and descendants)
  const potentialParents = animals.filter(animal => !editId || animal.id !== editId);

  return (
    <ModalRightScreenWithContext isOpen={isOpen} onClose={onClose} width="md:w-2/5 w-full">
      <ModalRightScreenWithContext.Header>
        <ModalRightScreenWithContext.Title>
          {editId ? 'Edit Animal' : 'Add New Animal'}
        </ModalRightScreenWithContext.Title>
        <ModalRightScreenWithContext.Subtitle>
          {editId ? 'Update the details below' : 'Fill in the details below'}
        </ModalRightScreenWithContext.Subtitle>
      </ModalRightScreenWithContext.Header>
      
      <ModalRightScreenWithContext.Content>
        <Formik
          initialValues={initialValues}
          validationSchema={animalValidationSchema}
          enableReinitialize={true}
          onSubmit={onSubmit}
        >
          {({ isSubmitting, values }) => (
            <Form className="flex flex-col gap-1 pb-20">
              {/* Basic Information Section */}
              <div className={sectionStyle}>
                <div 
                  className={sectionHeaderStyle}
                  onClick={() => toggleSection('basic')}
                >
                  <h3 className={sectionTitleStyle}>Basic Information</h3>
                  <span className="text-xl transition-transform duration-200">
                    {expandedSections.basic ? '▼' : '►'}
                  </span>
                </div>
                
                {expandedSections.basic && (
                  <BasicInfoSection
                    inputStyle={inputStyle}
                    fieldGroupStyle={fieldGroupStyle}
                    labelStyle={labelStyle}
                    errorStyle={errorStyle}
                  />
                )}
              </div>

              {/* Relationships Section */}
              <div className={sectionStyle}>
                <div 
                  className={sectionHeaderStyle}
                  onClick={() => toggleSection('relationships')}
                >
                  <h3 className={sectionTitleStyle}>Relationships</h3>
                  <span className="text-xl transition-transform duration-200">
                    {expandedSections.relationships ? '▼' : '►'}
                  </span>
                </div>
                
                {expandedSections.relationships && (
                  <RelationshipsSection
                    inputStyle={inputStyle}
                    fieldGroupStyle={fieldGroupStyle}
                    labelStyle={labelStyle}
                    errorStyle={errorStyle}
                    breeds={breeds}
                    herds={herds}
                    pastures={pastures}
                    breedsLoading={breedsLoading}
                    herdsLoading={herdsLoading}
                    pasturesLoading={pasturesLoading}
                    potentialParents={potentialParents}
                  />
                )}
              </div>
              
              {/* Financial Details Section */}
              <div className={sectionStyle}>
                <div 
                  className={sectionHeaderStyle}
                  onClick={() => toggleSection('financial')}
                >
                  <h3 className={sectionTitleStyle}>Financial Details</h3>
                  <span className="text-xl transition-transform duration-200">
                    {expandedSections.financial ? '▼' : '►'}
                  </span>
                </div>
                
                {expandedSections.financial && (
                  <FinancialDetailsSection
                    inputStyle={inputStyle}
                    fieldGroupStyle={fieldGroupStyle}
                    labelStyle={labelStyle}
                    errorStyle={errorStyle}
                    showCauseOfDeath={values.status === 'Deceased'}
                  />
                )}
              </div>
              
              {/* Weight Records Section */}
              <div className={sectionStyle}>
                <div 
                  className={sectionHeaderStyle}
                  onClick={() => toggleSection('weights')}
                >
                  <h3 className={sectionTitleStyle}>Weight Records</h3>
                  <span className="text-xl transition-transform duration-200">
                    {expandedSections.weights ? '▼' : '►'}
                  </span>
                </div>
                
                {expandedSections.weights && (
                  <WeightRecordsSection
                    inputStyle={inputStyle}
                    fieldGroupStyle={fieldGroupStyle}
                    labelStyle={labelStyle}
                    errorStyle={errorStyle}
                  />
                )}
              </div>
              
              <ModalRightScreenWithContext.Footer className="mt-6 border-t pt-4 border-borderColor fixed bottom-4 right-0 bg-white dark:bg-surfaceColor w-full md:w-2/5 px-4">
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
                  {editId ? 'Update Animal' : 'Add Animal'}
                </ButtonFromTheme>
              </ModalRightScreenWithContext.Footer>
            </Form>
          )}
        </Formik>
      </ModalRightScreenWithContext.Content>
    </ModalRightScreenWithContext>
  );
};

export default AnimalFormModal;
