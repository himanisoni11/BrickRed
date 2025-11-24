import useSWR from 'swr';
import { useState, useCallback } from 'react';

// Define types for better type safety
export interface Animal {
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

export interface AnimalsResponse {
  data: Animal[];
  meta: {
    total: number;
    limit: number;
    offset: number;
    sort: string;
    order: string;
  };
}

export interface AnimalsFilters {
  search?: string;
  tagNumber?: string;
  name?: string;
  status?: string;
  sex?: string;
  breedId?: string;
  herdId?: string;
  classification?: string; // Special value "UNCLASSIFIED" filters for animals with null classification
  limit?: number;
  offset?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export default function useAnimals(teamSlug: string, options?: { noFilters?: boolean }) {
  // State for managing filters, sort, and pagination
  const [filters, setFilters] = useState<AnimalsFilters>({
    limit: 20,
    offset: 0,
    sort: 'tagNumber',
    order: 'asc',
  });

  // Build query string from filters
  const buildQueryString = useCallback((filters: AnimalsFilters) => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          value.forEach(v => params.append(key, v.toString()));
        } else if (typeof value === 'boolean') {
          params.append(key, value.toString());
        } else {
          params.append(key, value.toString());
        }
      }
    });
    
    return params.toString();
  }, []);

  // Build the fetch URL with query parameters
  const fetchUrl = teamSlug ? 
    options?.noFilters 
      ? `/api/teams/${teamSlug}/manage/animals?limit=1000&sort=tagNumber&order=asc`
      : `/api/teams/${teamSlug}/manage/animals?${buildQueryString(filters)}`
    : null;

  // Fetch data using SWR
  const fetcher = (url: string) =>
    fetch(url).then(res => {
      if (!res.ok) throw new Error('Failed to fetch animals');
      return res.json();
    });

  const { data, error, mutate, isLoading } = useSWR<AnimalsResponse>(
    fetchUrl, 
    fetcher,
    {
      keepPreviousData: true, // Keep previous data while fetching new data
      revalidateOnFocus: false, // Don't refetch when window regains focus
      dedupingInterval: 1000, // Dedupe requests within 1 second
    }
  );

  // Update filters with partial updates
  const updateFilters = useCallback((newFilters: Partial<AnimalsFilters>) => {
    setFilters(prev => {
      const updatedFilters = { ...prev };
      
      // Apply new filters
      Object.entries(newFilters).forEach(([key, value]) => {
        if (value === undefined) {
          // Remove the filter if value is undefined
          delete updatedFilters[key as keyof AnimalsFilters];
        } else {
          (updatedFilters as any)[key] = value;
        }
      });
      
      // If changing filters (not just offset/limit), reset to first page
      if (Object.keys(newFilters).some(key => key !== 'offset' && key !== 'limit')) {
        updatedFilters.offset = 0;
      }
      
      return updatedFilters;
    });
  }, []);

  // Helper for pagination
  const goToPage = useCallback((page: number) => {
    const offset = page * filters.limit!;
    updateFilters({ offset });
  }, [filters.limit, updateFilters]);

  // CRUD operations
  const createAnimal = async (animal: Partial<Animal>) => {
    const res = await fetch(`/api/teams/${teamSlug}/manage/animals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(animal),
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error?.message || 'Failed to create animal');
    }
    
    mutate();
    return res.json();
  };

  const updateAnimal = async (animal: Partial<Animal> & { id: string }) => {
    const res = await fetch(`/api/teams/${teamSlug}/manage/animals`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(animal),
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error?.message || 'Failed to update animal');
    }
    
    mutate();
    return res.json();
  };

  const deleteAnimal = async (id: string) => {
    const res = await fetch(`/api/teams/${teamSlug}/manage/animals`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error?.message || 'Failed to delete animal');
    }
    
    mutate();
  };

  return {
    animals: data?.data || [],
    meta: data?.meta,
    isLoading,
    isError: !!error,
    error,
    filters,
    updateFilters,
    goToPage,
    createAnimal,
    updateAnimal,
    deleteAnimal,
    mutate
  };
}

// Create a separate hook for fetching all animals
export function useAllAnimals(teamSlug: string) {
  const fetcher = (url: string) =>
    fetch(url).then(res => {
      if (!res.ok) throw new Error('Failed to fetch animals');
      return res.json();
    });

  // Always provide a URL even if teamSlug is empty to prevent conditional hook calls
  const url = teamSlug 
    ? `/api/teams/${teamSlug}/manage/animals?limit=1000&sort=tagNumber&order=asc` 
    : null;

  const { data, error, mutate, isLoading } = useSWR<AnimalsResponse>(
    url,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 1000,
    }
  );

  return {
    animals: data?.data || [],
    isLoading,
    isError: !!error,
    mutate
  };
}
