import { Theme } from '@prisma/client';
import { useEffect, useState } from 'react';
import useColors from './useColors';

//remove usage of defaultTheme
//TODO: create useLogo
const defaultTheme: Theme = {
  primaryColor: '#16355D',
  secondaryColor: '#BA2025',
  teamId: '',
  logo: null,
  id: 0,
};

const useOrgTheme = (slug: string) => {
  const [theme, setTheme] = useState<Theme>(defaultTheme);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { applyColor } = useColors();

  useEffect(() => {
    const fetchTheme = async () => {
      try {
        const response = await fetch(`/api/teams/${slug}/orgTheme`);
        if (!response.ok) {
          throw new Error('Failed to fetch theme');
        }

        const data = await response.json();
        setTheme(data.data);
        applyColor('primary', data.data.primaryColor);
        applyColor('secondary', data.data.secondaryColor);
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
