import { CreateLicenseData, UpdateLicenseData } from "types/license";



export const createLicense = async (teamSlug: string, data: CreateLicenseData) => {
  const response = await fetch(`/api/teams/${teamSlug}/licenses`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create license');
  }

  return await response.json();
};

export const updateLicense = async (
  teamSlug: string,
  licenseId: string,
  data: UpdateLicenseData
) => {
  const response = await fetch(`/api/teams/${teamSlug}/licenses/${licenseId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to update license');
  }

  return await response.json();
};

export const deleteLicense = async (teamSlug: string, licenseId: string) => {
  const response = await fetch(`/api/teams/${teamSlug}/licenses/${licenseId}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to delete license');
  }

  return true;
};
