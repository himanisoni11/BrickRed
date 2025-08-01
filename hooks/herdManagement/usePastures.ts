import useSWR from 'swr';

export function usePastures(teamSlug: string) {
  const fetcher = (url: string) =>
    fetch(url).then(res => {
      if (!res.ok) {
        throw new Error(`API error: ${res.status}`);
      }
      return res.json();
    }).then(res => res.data);

  const { data, error, mutate, isLoading } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/pasture` : null,
    fetcher
  );

  const createPasture = async (pasture: any) => {
    // Ensure zoneId is included if present
    const payload = { ...pasture };
    if (pasture.zoneId !== undefined) {
      payload.zoneId = pasture.zoneId || null;
    }
    const response = await fetch(`/api/teams/${teamSlug}/manage/pasture`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to create pasture');
    }
    
    mutate();
    return response.json();
  };

  const updatePasture = async (pasture: any) => {
    if (!pasture.id) {
      throw new Error('Pasture ID is required for updates');
    }
    // Ensure zoneId is included if present
    const payload = { ...pasture };
    if (pasture.zoneId !== undefined) {
      payload.zoneId = pasture.zoneId || null;
    }
    const response = await fetch(`/api/teams/${teamSlug}/manage/pasture`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to update pasture');
    }
    
    mutate();
    return response.json();
  };

  const deletePasture = async (id: string) => {
    const response = await fetch(`/api/teams/${teamSlug}/manage/pasture`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to delete pasture');
    }
    
    mutate();
  };

  // Download PDF report for a pasture
  const downloadPasturePdf = async (pastureId: string) => {
    const url = `/api/teams/${teamSlug}/manage/pasture?downloadPdf=${pastureId}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to download PDF');
    const blob = await res.blob();
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = 'Pasture_Report.pdf';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  // Associate selected pasture IDs with a zone using manage/pasture endpoint
  const associatePasturesWithZone = async (
    locationId: string,
    zoneId: string,
    pastureIds: string[]
  ) => {
    // Fetch all pastures first (from cache or API)
    const response = await fetch(`/api/teams/${teamSlug}/manage/pasture`);
    if (!response.ok) {
      throw new Error('Failed to fetch pastures');
    }
    const allPastures = await response.json();
    const pastures = allPastures.data || [];

    // 1. Set zoneId for selected pastures
    for (const pasture of pastures) {
      if (pastureIds.includes(pasture.id)) {
        // Only update if not already set
        if (pasture.zoneId !== zoneId) {
          await fetch(`/api/teams/${teamSlug}/manage/pasture`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...pasture, zoneId }),
          });
        }
      } else if (pasture.zoneId === zoneId) {
        // 2. Remove zoneId from pastures previously associated but not selected
        await fetch(`/api/teams/${teamSlug}/manage/pasture`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...pasture, zoneId: null }),
        });
      }
    }
    mutate();
  };

  return {
    pastures: data,
    isLoading,
    isError: !!error,
    error,
    createPasture,
    updatePasture,
    deletePasture,
    downloadPasturePdf,
    associatePasturesWithZone,
    mutate
  };
}
