import useSWR from 'swr';
import { useState } from 'react';

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  description: string;
  eventType: 
    | 'HealthRecord'
    | 'WeightRecord' 
    | 'BreedingRecord' 
    | 'Created' 
    | 'Updated'
    | 'StatusChange'
    | 'ClassificationChange'
    | 'PastureChange'
    | 'HerdChange'
    | 'Offspring'
    | 'ParentageUpdate'
    | 'HerdAssignment'
    | 'MedicationAdministered';
  metadata?: {
    // Common fields
    id?: string;
    createdAt?: Date;
    
    // Health record fields
    recordDate?: Date;
    type?: string;
    diagnosis?: string | null;
    notes?: string | null;
    administeredBy?: string | null;
    withdrawalDate?: Date | null;
    
    // Medication fields
    medication?: { name?: string } | null;
    
    // Breeding record fields
    breedingDate?: Date;
    calvingDate?: Date | null;
    calvingNotes?: string | null;
    calvingEase?: string | null;
    
    // Weight record fields
    weightLbs?: number;

    // Herd fields
    herdName?: string;
    newClassification?: string;
    oldClassification?: string;
    
    // Other potential fields
    [key: string]: any;  // Allow other fields for flexibility
  };
}

export interface UseAnimalTimelineOptions {
  limit?: number;
  offset?: number;
}

export function useAnimalTimeline(teamSlug: string, animalId: string, options: UseAnimalTimelineOptions = {}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { limit = 50, offset = 0 } = options;

  // Match the fetcher pattern from useBreeds.ts
  const fetcher = (url: string) =>
    fetch(url).then(res => res.json()).then(res => {
      // Ensure events are sorted newest first before returning data
      if (res.data?.events) {
        res.data.events.sort((a: TimelineEvent, b: TimelineEvent) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
      }
      return res.data;
    });

  const { data, error, mutate, isLoading } = useSWR(
    animalId ? `/api/teams/${teamSlug}/manage/animal-timeline?animalId=${animalId}&limit=${limit}&offset=${offset}` : null,
    fetcher
  );

  const openTimelineModal = () => setIsModalOpen(true);
  const closeTimelineModal = () => setIsModalOpen(false);

  return {
    timeline: data?.events || [],
    meta: data?.meta,
    isLoading,
    isError: !!error,
    mutate,
    isModalOpen,
    openTimelineModal,
    closeTimelineModal
  };
}
