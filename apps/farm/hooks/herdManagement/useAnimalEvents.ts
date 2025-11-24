import useSWR from 'swr';
import { useState, useCallback } from 'react';
import { AnimalEventType } from '@prisma/client';

// Define filter parameter types
export interface AnimalEventFilters {
  animalId?: string;
  eventType?: AnimalEventType;
  startDate?: Date | string;
  endDate?: Date | string;
  pastureId?: string;
  batchEventId?: string;
  includeAnimal?: boolean;
  includeBatchEvent?: boolean;
  includePasture?: boolean;
  limit?: number;
  offset?: number;
}

export interface AnimalEventData {
  id?: string;
  eventDate: Date | string;
  eventType: AnimalEventType;
  animalId: string;
  notes?: string;
  cost?: number;
  revenue?: number;
  pastureId?: string;
  batchEventId?: string;
  metadata?: any;
  // Include related data fields when they are included
  animal?: any;
  pasture?: any;
  batchEvent?: any;
}

export interface BatchEventData {
  description?: string;
  notes?: string;
  pastureId?: string;
  metadata?: any;
}

export interface AnimalEventForBatch {
  animalId: string;
  notes?: string;
  cost?: number;
  revenue?: number;
  pastureId?: string;
  metadata?: any;
}

export interface BatchEventCreate {
  eventDate: Date | string;
  eventType: AnimalEventType;
  animals: AnimalEventForBatch[];
  batchDetails?: BatchEventData;
}

export function useAnimalEvents(teamSlug: string, initialFilters: AnimalEventFilters = {}) {
  const [filters, setFilters] = useState<AnimalEventFilters>(initialFilters);

  // Build query string from filters
  const buildQueryString = (filterParams: AnimalEventFilters): string => {
    const params = new URLSearchParams();
    
    Object.entries(filterParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        // Handle dates
        if (value instanceof Date) {
          params.append(key, value.toISOString());
        } 
        // Handle booleans
        else if (typeof value === 'boolean') {
          params.append(key, String(value));
        }
        // Handle everything else
        else {
          params.append(key, String(value));
        }
      }
    });
    
    return params.toString();
  };

  const queryString = buildQueryString(filters);
  const apiUrl = teamSlug ? 
    `/api/teams/${teamSlug}/manage/animal-events${queryString ? `?${queryString}` : ''}` : 
    null;

  const fetcher = (url: string) =>
    fetch(url).then(res => res.json()).then(res => ({
      events: res.data,
      pagination: res.pagination
    }));

  const { data, error, mutate, isLoading } = useSWR(apiUrl, fetcher);

  // Create a single animal event
  const createEvent = async (event: Omit<AnimalEventData, 'id'>) => {
    const response = await fetch(`/api/teams/${teamSlug}/manage/animal-events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to create event');
    }
    
    const result = await response.json();
    mutate();
    return result.data;
  };

  // Create batch events
  const createBatchEvent = async (batchEvent: BatchEventCreate) => {
    const response = await fetch(`/api/teams/${teamSlug}/manage/animal-events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...batchEvent,
        isBatch: true
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to create batch event');
    }
    
    const result = await response.json();
    mutate();
    return result.data;
  };

  // Update an animal event
  const updateEvent = async (event: AnimalEventData) => {
    if (!event.id) {
      throw new Error('Event ID is required for update');
    }
    
    const response = await fetch(`/api/teams/${teamSlug}/manage/animal-events`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to update event');
    }
    
    const result = await response.json();
    mutate();
    return result.data;
  };

  // Delete an event (with option to delete the entire batch)
  const deleteEvent = async (id: string, deleteBatch: boolean = false) => {
    const response = await fetch(`/api/teams/${teamSlug}/manage/animal-events`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, deleteBatch }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to delete event');
    }
    
    mutate();
  };

  // Update filters to fetch different events
  const updateFilters = useCallback((newFilters: AnimalEventFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  // Reset filters to initial state
  const resetFilters = () => {
    setFilters(initialFilters);
  };

  // Reset pagination to first page
  const resetPagination = () => {
    setFilters(prev => ({ ...prev, offset: 0 }));
  };

  // Go to next page
  const nextPage = () => {
    if (data?.pagination) {
      const { limit, total, offset } = data.pagination;
      if (offset + limit < total) {
        setFilters(prev => ({ ...prev, offset: offset + limit }));
      }
    }
  };

  // Go to previous page
  const previousPage = () => {
    if (data?.pagination) {
      const { limit, offset } = data.pagination;
      if (offset - limit >= 0) {
        setFilters(prev => ({ ...prev, offset: offset - limit }));
      }
    }
  };

  // Go to specific page
  const goToPage = (page: number) => {
    if (data?.pagination) {
      const { limit, total } = data.pagination;
      const newOffset = (page - 1) * limit;
      if (newOffset >= 0 && newOffset < total) {
        setFilters(prev => ({ ...prev, offset: newOffset }));
      }
    }
  };

  return {
    events: data?.events || [],
    pagination: data?.pagination,
    isLoading,
    isError: !!error,
    error,
    filters,
    
    // Filter operations
    updateFilters,
    resetFilters,
    
    // CRUD operations
    createEvent,
    createBatchEvent,
    updateEvent,
    deleteEvent,
    
    // Pagination operations
    resetPagination,
    nextPage,
    previousPage,
    goToPage,
    
    // Manual refresh
    mutate
  };
}
