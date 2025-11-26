import { app } from '@saas-monorepo/core';
import { useOrgTheme } from '@saas-monorepo/core';
// OLD: from '@saas-monorepo/core';
import { useTeam } from '@saas-monorepo/core';
// OLD: from '@saas-monorepo/core';
import Image from 'next/image';
import { useRouter } from 'next/router';

// Shimmer effect component for loading state
const ShimmerEffect = () => (
  <div className="flex items-center gap-2 animate-pulse">
    <div className="w-[30px] h-[30px] rounded-full bg-gray-200 dark:bg-gray-700" />
    <div className="h-8 w-32 bg-gray-200 dark:bg-gray-700 rounded" />
  </div>
);

const Brand = () => {
  const router = useRouter();
  const { theme, loading } = useOrgTheme(router.query.slug as string);
  const { team, isLoading } = useTeam(router.query.slug as string);

  // Show shimmer while loading
  if (loading || isLoading) {
    return <ShimmerEffect />;
  }

  if (theme.logo) {
    return (
      <div className="flex flex-col shrink-0 justify-center items-center text-[28px] font-semibold gap-1 dark:text-gray-100 max-w-[200px] sm:max-w-[250px] md:max-w-[300px]">
        <div className="flex items-center gap-2">
          <Image
            src={theme.logo}
            alt={app.name}
            width={30}
            height={30}
          />
          <span className="truncate">{team?.name}</span>
        </div>
      </div>
    );
  } else {
    return (
      <div className="flex flex-col shrink-0 justify-center items-start text-[28px] font-semibold gap-0 dark:text-gray-100 max-w-[200px] sm:max-w-[250px] md:max-w-[300px]">
        <span className="truncate leading-none">{team?.name}</span>
        <span className="text-[10px] font-normal text-gray-500 dark:text-gray-400 leading-none">A VisionAI Product</span>
      </div>
    );
  }
};

export default Brand;
