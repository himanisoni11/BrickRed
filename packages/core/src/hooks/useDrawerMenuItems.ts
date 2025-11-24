import useSWR from 'swr';
import fetcher from '../lib/fetcher';

export const useDrawerMenuItems = () => {
  const { data, error, isLoading } = useSWR('/api/menus', fetcher);

  return {
    data: data?.data,
    loading: isLoading,
    error,
  };
};

export default useDrawerMenuItems;
