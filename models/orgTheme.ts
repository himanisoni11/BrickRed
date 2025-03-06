import { prisma } from '@/lib/prisma';
import { Theme } from '@prisma/client';

export const getOrgTheme = async (teamSlug: string): Promise<Theme> => {
  const theme = await prisma.theme.findFirstOrThrow({
    where: { team: { slug: teamSlug } },
  });

  return theme;
};
