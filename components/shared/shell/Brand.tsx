import app from '@/lib/app';
import Image from 'next/image';
import useTheme from 'hooks/useTheme';

const Brand = () => {
  const { theme } = useTheme();
  return (
    <div className="flex shrink-0 justify-center items-center text-[28px] font-semibold gap-2 dark:text-gray-100">
      <Image
        src={app.logoUrl}
        alt={app.name}
        width={30}
        height={30}
      />
      {app.name}
    </div>
  );
};

export default Brand;
