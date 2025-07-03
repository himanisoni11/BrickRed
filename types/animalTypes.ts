import * as Yup from 'yup';

export interface AnimalFormValues {
  // Basic information
  tagNumber: string;
  name?: string;
  sex: 'Male' | 'Female' | '';
  dateOfBirth: string;
  status?: 'Active' | 'Sold' | 'Deceased' | 'Cull';
  notes?: string;
  imageUrl?: string;
  
  // Relationships - breed is now optional
  breedId?: string;
  herdId?: string;
  damId?: string;
  sireId?: string;
  currentPastureId?: string;
  
  // Financial details
  acquisitionDate?: string;
  acquisitionCost?: number | '';
  saleDate?: string;
  salePrice?: number | '';
  causeOfDeath?: string;
  
  // Weight records
  birthWeight?: number | '';
  weaningWeight?: number | '';
  yearlingWeight?: number | '';
  currentWeight?: number | '';
}

export interface ExtendedAnimal {
  id: string;
  tagNumber: string;
  name?: string;
  sex: 'Male' | 'Female';
  dateOfBirth: string;
  status?: 'Active' | 'Sold' | 'Deceased' | 'Cull';
  breedId?: string;
  herdId?: string;
  currentPastureId?: string;
  breed?: { id: string; name: string };
  herd?: { id: string; name: string };
  currentPasture?: { id: string; name: string };
  notes?: string;
  acquisitionDate?: string;
  acquisitionCost?: number;
  saleDate?: string;
  salePrice?: number;
  causeOfDeath?: string;
  birthWeight?: number;
  weaningWeight?: number;
  yearlingWeight?: number;
  currentWeight?: number;
  imageUrl?: string;
  damId?: string;
  sireId?: string;
  dam?: ExtendedAnimal;
  sire?: ExtendedAnimal;
  offspringFromDam?: ExtendedAnimal[];
  offspringFromSire?: ExtendedAnimal[];
}

// Validation schema for animal form - making breedId optional to match API requirements
export const animalValidationSchema = Yup.object().shape({
  // Required fields
  tagNumber: Yup.string().required('Tag Number is required'),
  sex: Yup.string().required('Sex is required') as Yup.StringSchema<'Male' | 'Female' | ''>,
  dateOfBirth: Yup.date().required('Date of Birth is required'),
  
  // Optional fields with validation
  breedId: Yup.string(), // breedId is now optional
  name: Yup.string(),
  status: Yup.string(),
  notes: Yup.string(),
  imageUrl: Yup.string().url('Must be a valid URL').nullable(),
  
  // Relationships - these remain optional
  herdId: Yup.string(),
  damId: Yup.string(),
  sireId: Yup.string(),
  currentPastureId: Yup.string(),
  
  // Financial details
  acquisitionDate: Yup.date().nullable(),
  acquisitionCost: Yup.number().min(0, 'Must be positive or zero').nullable(),
  saleDate: Yup.date().nullable(),
  salePrice: Yup.number().min(0, 'Must be positive or zero').nullable(),
  causeOfDeath: Yup.string(),
  
  // Weight records
  birthWeight: Yup.number().min(0, 'Must be positive or zero').nullable(),
  weaningWeight: Yup.number().min(0, 'Must be positive or zero').nullable(),
  yearlingWeight: Yup.number().min(0, 'Must be positive or zero').nullable(),
  currentWeight: Yup.number().min(0, 'Must be positive or zero').nullable()
});
