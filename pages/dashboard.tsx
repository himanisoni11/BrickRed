import { Loading } from '@/components/shared';
import useTeams from 'hooks/useTeams';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import type { NextPageWithLayout } from 'types';
import { useSession, signOut } from 'next-auth/react';
import { mutate } from 'swr';

const Dashboard: NextPageWithLayout = () => {
  const router = useRouter();
  const { teams, isLoading, mutateTeams } = useTeams();
  const { data: session, status } = useSession();

  useEffect(() => {
    // Handle logout query parameter
    if (router.query.logout === 'true') {
      localStorage.clear();
      sessionStorage.clear();
      signOut({ redirect: false }).then(() => {
        router.replace('/auth/login', undefined, { shallow: true });
      });
      return;
    }

    // Authentication check first
    if (status === 'unauthenticated') {
      router.push('/auth/login');
      return;
    }
    
    // Session integrity check
    if (status === 'authenticated' && !session) {
      // Clear cache and logout - corrupted session
      mutateTeams();
      mutate(() => true, undefined, { revalidate: false });
      signOut({ redirect: false }).then(() => {
        router.push('/auth/login');
      });
      return;
    }
    
    // Normal authenticated flow
    if (status === 'authenticated' && session && !isLoading && teams) {
      if (teams.length > 0) {
        router.push(`/teams/${teams[0].slug}/settings`);
      } else {
        router.push('teams?newTeam=true');
      }
    }
  }, [status, session, isLoading, teams, router.query.logout, mutateTeams]);

  return <Loading />;
};

export async function getStaticProps({ locale }: GetServerSidePropsContext) {
  return {
    props: {
      ...(locale ? await serverSideTranslations(locale, ['common']) : {}),
    },
  };
}

export default Dashboard;
