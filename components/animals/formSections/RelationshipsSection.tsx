import React from 'react';
import { Field, ErrorMessage } from 'formik';
import { Animal } from 'hooks/herdManagement/useAnimals';

interface RelationshipsSectionProps {
  inputStyle: string;
  fieldGroupStyle: string;
  labelStyle: string;
  errorStyle: string;
  breeds: any[];
  herds: any[];
  pastures: any[];
  breedsLoading: boolean;
  herdsLoading: boolean;
  pasturesLoading: boolean;
  potentialParents: Animal[];
}

const RelationshipsSection: React.FC<RelationshipsSectionProps> = ({
  inputStyle,
  fieldGroupStyle,
  labelStyle,
  errorStyle,
  breeds,
  herds,
  pastures,
  breedsLoading,
  herdsLoading,
  pasturesLoading,
  potentialParents,
}) => {
  return (
    <div className="space-y-4">
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Breed</label>
        <Field
          as="select"
          name="breedId"
          className={inputStyle}
        >
          <option value="">Select a breed (optional)</option>
          {!breedsLoading && breeds?.map(breed => (
            <option key={breed.id} value={breed.id}>{breed.name}</option>
          ))}
        </Field>
        <ErrorMessage name="breedId" component="div" className={errorStyle} />
      </div>
      
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Herd</label>
        <Field
          as="select"
          name="herdId"
          className={inputStyle}
        >
          <option value="">No Herd</option>
          {!herdsLoading && herds?.map(herd => (
            <option key={herd.id} value={herd.id}>{herd.name}</option>
          ))}
        </Field>
        <ErrorMessage name="herdId" component="div" className={errorStyle} />
      </div>
      
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Dam (Mother)</label>
        <Field
          as="select"
          name="damId"
          className={inputStyle}
        >
          <option value="">Unknown Dam</option>
          {potentialParents
            .filter(animal => animal.sex === 'Female')
            .map(animal => (
              <option key={animal.id} value={animal.id}>
                {animal.name || animal.tagNumber}
              </option>
            ))
          }
        </Field>
        <ErrorMessage name="damId" component="div" className={errorStyle} />
      </div>
      
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Sire (Father)</label>
        <Field
          as="select"
          name="sireId"
          className={inputStyle}
        >
          <option value="">Unknown Sire</option>
          {potentialParents
            .filter(animal => animal.sex === 'Male')
            .map(animal => (
              <option key={animal.id} value={animal.id}>
                {animal.name || animal.tagNumber}
              </option>
            ))
          }
        </Field>
        <ErrorMessage name="sireId" component="div" className={errorStyle} />
      </div>
      
      <div className={fieldGroupStyle}>
        <label className={labelStyle}>Current Pasture</label>
        <Field
          as="select"
          name="currentPastureId"
          className={inputStyle}
        >
          <option value="">No Pasture</option>
          {!pasturesLoading && pastures?.map(pasture => (
            <option key={pasture.id} value={pasture.id}>{pasture.name}</option>
          ))}
        </Field>
        <ErrorMessage name="currentPastureId" component="div" className={errorStyle} />
      </div>
    </div>
  );
};

export default RelationshipsSection;


