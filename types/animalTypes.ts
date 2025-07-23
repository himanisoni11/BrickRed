import * as Yup from 'yup';

export interface AnimalFormValues {
  // Basic information
  tagNumber: string;
  name: string;
  sex: string;
  dateOfBirth: string;
  status: string;
  classification: string;
  notes: string;
  imageUrl: string;
  
  // Relationships - breed is now optional
  breedId?: string;
  herdId?: string;
  damId?: string;
  sireId?: string;
  currentPastureId?: string;
  
  // Financial details
  acquisitionDate?: string;
  acquisitionCost: string | number;
  saleDate?: string;
  salePrice: string | number;
  causeOfDeath?: string;
  
  // Weight records
  birthWeight: string | number;
  weaningWeight: string | number;
  yearlingWeight: string | number;
  currentWeight: string | number;
}

export interface ExtendedAnimal {
  id: string;
  tagNumber: string;
  name?: string;
  sex: 'Male' | 'Female';
  dateOfBirth: string;
  status: string;
  classification?: string;
  notes?: string;
  imageUrl?: string;
  breedId?: string;
  herdId?: string;
  damId?: string;
  sireId?: string;
  currentPastureId?: string;
  acquisitionDate?: string;
  acquisitionCost?: number;
  saleDate?: string;
  salePrice?: number;
  causeOfDeath?: string;
  birthWeight?: number;
  weaningWeight?: number;
  yearlingWeight?: number;
  currentWeight?: number;
  breed?: { id: string; name: string };
  herd?: { id: string; name: string };
  dam?: { id: string; tagNumber: string; name?: string };
  sire?: { id: string; tagNumber: string; name?: string };
  currentPasture?: { id: string; name: string };
}

// Validation schema for animal form - making breedId optional to match API requirements
export const animalValidationSchema = Yup.object().shape({
  // Required fields
  tagNumber: Yup.string().required('Tag number is required'),
  sex: Yup.string().oneOf(['Male', 'Female'], 'Sex must be Male or Female').required('Sex is required') as Yup.StringSchema<'Male' | 'Female' | ''>,
  dateOfBirth: Yup.date().required('Date of birth is required'),
  
  // Optional fields with validation
  breedId: Yup.string(), // breedId is now optional
  name: Yup.string(),
  status: Yup.string().oneOf(['Active', 'Sold', 'Deceased', 'Cull'], 'Invalid status'),
  notes: Yup.string(),
  imageUrl: Yup.string().url('Must be a valid URL').nullable(),
  classification: Yup.string().oneOf(['CALF', 'STOCKER', 'FEEDER', 'OTHER', ''], 'Invalid classification'),
  
  // Relationships - these remain optional
  herdId: Yup.string(),
  damId: Yup.string(),
  sireId: Yup.string(),
  currentPastureId: Yup.string(),
  
  // Financial details
  acquisitionDate: Yup.date(),
  acquisitionCost: Yup.number().min(0, 'Cost must be positive').nullable(),
  saleDate: Yup.date(),
  salePrice: Yup.number().min(0, 'Price must be positive').nullable(),
  causeOfDeath: Yup.string(),
  
  // Weight records
  birthWeight: Yup.number().min(0, 'Weight must be positive').nullable(),
  weaningWeight: Yup.number().min(0, 'Weight must be positive').nullable(),
  yearlingWeight: Yup.number().min(0, 'Weight must be positive').nullable(),
  currentWeight: Yup.number().min(0, 'Weight must be positive').nullable(),
});
