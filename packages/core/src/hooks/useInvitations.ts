import useSWR, { mutate } from 'swr';
import fetcher from '../lib/fetcher';
import type { ApiResponse } from '../types';
import { Invitation, TeamMember, User } from '@saas-monorepo/database';

export type TeamInvitation = Invitation & {
  url: string;
  teamMember: TeamMember & {
    user: User;
  };
};

interface Props {
  slug: string;
  sentViaEmail: boolean;
}

const useInvitations = ({ slug, sentViaEmail }: Props) => {
  const url = `/api/teams/${slug}/invitations?sentViaEmail=${sentViaEmail}`;

  const { data, error, isLoading } = useSWR<ApiResponse<TeamInvitation[]>>(
    url,
    fetcher
  );

  const mutateInvitation = async () => {
    mutate(url);
  };

  return {
    isLoading,
    isError: error,
    invitations: data?.data,
    mutateInvitation,
  };
};

export default useInvitations;
