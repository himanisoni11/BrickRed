import app from '@/lib/app';
import useOrgTheme from 'hooks/useOrgTheme';
import useTeam from 'hooks/useTeam';
import Image from 'next/image';
import { useRouter } from 'next/router';
import Loading from '../Loading';

const Brand = () => {
  const router = useRouter();
  const { theme, loading } = useOrgTheme(router.query.slug as string);
  const { team, isLoading } = useTeam(router.query.slug as string);

  if (isLoading || loading) {
    return <Loading size="sm" />;
  }

  return (
    <div className="flex shrink-0 justify-center items-center text-[28px] font-semibold gap-2 dark:text-gray-100">
      <Image
        src={theme.logo ?? app.logoUrl}
        alt={app.name}
        width={30}
        height={30}
      />
      {team?.name}
    </div>
  );
};

export default Brand;
