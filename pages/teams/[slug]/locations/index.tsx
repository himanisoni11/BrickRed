import { Locations } from '@/components/locations';
import { getTeams } from 'models/team';
import { GetStaticPaths, GetStaticProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import type { NextPageWithLayout } from 'types';


const AllLocations: NextPageWithLayout = () => {
  return <Locations />;
};

export const getStaticPaths: GetStaticPaths = async () => {
//   const teams = await ();
//   const paths = (teams || []).map((team) => ({
//     params: { slug: team.slug },
//   }));

  return { paths:[], fallback: false };
};

export const getStaticProps: GetStaticProps = async ({ locale }) => {
  return {
    props: {
      ...(locale ? await serverSideTranslations(locale, ['common']) : {}),
    },
  };
};

export default AllLocations;
