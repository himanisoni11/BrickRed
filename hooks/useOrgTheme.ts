import { Theme } from '@prisma/client';
import { useEffect, useState } from 'react';

const defaultTheme: Theme = {
  primaryColor: '#16355D',
  secondaryColor: '#BA2025',
  logo: 'https://placehold.co/30/png',
  teamId: '',
  id: 0,
};

const useOrgTheme = (slug: string) => {
  const [theme, setTheme] = useState<Theme>(defaultTheme);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTheme = async () => {
      try {
        const response = await fetch(`/api/teams/${slug}/orgTheme`);
        if (!response.ok) {
          throw new Error('Failed to fetch theme');
        }

        const data = await response.json();
        setTheme(data.data);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchTheme();
  }, [slug]);

  return { theme, loading, error };
};

export default useOrgTheme;
