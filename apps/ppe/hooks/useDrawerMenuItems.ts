import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/router';
import { 
  DrawerMenuDataAPI,
  DEFAULT_MENU_DATA
} from '../types/menu';

interface ApiResponse {
  data: DrawerMenuDataAPI;
  error?: {
    message: string;
  };
}

// Cache duration in milliseconds (30 seconds)
const CACHE_DURATION = 30000;

export const useDrawerMenuItems = () => {
  // Initialize with default values instead of null
  const [data, setData] = useState<DrawerMenuDataAPI>(DEFAULT_MENU_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { slug } = router.query;
  
  // Use refs to track last fetch time and prevent redundant fetches
  const lastFetchTimeRef = useRef<number>(0);
  const isFetchingRef = useRef<boolean>(false);
  const dataRef = useRef<DrawerMenuDataAPI>(DEFAULT_MENU_DATA);

  // Move fetchMenuItems outside useEffect for accessibility in refetch
  const fetchMenuItems = useCallback(async (force = false) => {
    if (!slug || typeof slug !== 'string') {
      setLoading(false);
      return;
    }

    // Skip if currently fetching to prevent parallel requests
    if (isFetchingRef.current) {
      return;
    }

    // Use cache unless forced refresh
    const now = Date.now();
    if (
      !force && 
      dataRef.current !== DEFAULT_MENU_DATA && 
      now - lastFetchTimeRef.current < CACHE_DURATION
    ) {
      setData(dataRef.current);
      setLoading(false);
      return;
    }

    try {
      isFetchingRef.current = true;
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/teams/${slug}/drawerMenuItems`);
      
      if (!response.ok) {
        const errorData = await response.json() as { error: { message: string } };
        throw new Error(errorData.error?.message || 'Failed to fetch menu items');
      }
      
      const result = await response.json() as ApiResponse;
      
      // Ensure we have valid data with default fallbacks
      const safeData: DrawerMenuDataAPI = {
        menus: result.data.menus || [],
        tenantType: result.data.tenantType || '',
        theme: result.data.theme || { secondaryColor: '#BA2025' }
      };
      
      dataRef.current = safeData;
      lastFetchTimeRef.current = now;
      setData(safeData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      // On error, we still use default data
      setData(DEFAULT_MENU_DATA);
    } finally {
      setLoading(false);
      isFetchingRef.current = false;
    }
  }, [slug]);

  // Use a stable identity for the slug to prevent unnecessary refetches
  const stableSlug = useRef<string | null>(null);
  
  useEffect(() => {
    if (slug === stableSlug.current) {
      return; // Skip if slug hasn't changed
    }
    
    if (typeof slug === 'string') {
      stableSlug.current = slug;
      fetchMenuItems();
    }
  }, [slug, fetchMenuItems]);

  return {
    data, // This will never be null now
    loading,
    error,
    refetch: () => fetchMenuItems(true)
  };
};

export default useDrawerMenuItems;
