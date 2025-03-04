import fetcher from '@/lib/fetcher';
import type {
  Location,
  UserLocation,
  User,
  Animal,
  TeamMember,
} from '@prisma/client';
import useSWR, { mutate } from 'swr';
import type { ApiResponse } from 'types';

export type UserLocationWithDetails = UserLocation & { user: User };

export type UserWithUserLocations = User & { UserLocation: UserLocation[] } & {
  TeamMember: TeamMember;
};

export type LocationWithAnimals = Location & { Animal: Animal[] };

const useLocations = (teamSlug: string) => {
  const url = `/api/teams/${teamSlug}/locations`;

  const { data, error } = useSWR<ApiResponse<LocationWithAnimals[]>>(
    url,
    fetcher
  );

  const mutateLocations = async () => {
    mutate(url);
  };

  return {
    locations: data?.data,
    isLoading: !error && !data,
    isError: error,
    mutateLocations,
  };
};

export const useUserLocations = (teamSlug: string, locationId: string) => {
  const url = `/api/teams/${teamSlug}/locations/${locationId}/users`;

  const { data, error } = useSWR<ApiResponse<UserLocationWithDetails[]>>(
    url,
    fetcher
  );

  const mutateUserLocations = async () => {
    mutate(url);
  };

  return {
    userLocations: data?.data,
    isLoading: !error && !data,
    isError: error,
    mutateUserLocations,
  };
};

export const useLocationDetails = (teamSlug: string, locationId: string) => {
  const url = `/api/teams/${teamSlug}/locations/${locationId}`;

  const { data, error } = useSWR<ApiResponse<LocationWithAnimals>>(
    url,
    fetcher
  );

  const mutateLocationDetails = async () => {
    mutate(url);
  };

  return {
    locationDetails: data?.data,
    isLoading: !error && !data,
    isError: error,
    mutateLocationDetails,
  };
};

export const useLocationUsers = (teamSlug: string, locationId: string) => {
  const url = `/api/teams/${teamSlug}/locations/${locationId}/users`;

  const { data, error } = useSWR<ApiResponse<UserWithUserLocations[]>>(
    url,
    fetcher
  );

  const mutateLocationUsers = async () => {
    mutate(url);
  };

  return {
    locationUsers: data?.data,
    isLoading: !error && !data,
    isError: error,
    mutateLocationUsers,
  };
};

export default useLocations;
