import useSWR from 'swr';

const formatDate = (date: string | Date | undefined) => {
  if (!date) return '';
  if (typeof date === 'string') {
    // If ISO string, extract date part
    if (date.length >= 10) return date.slice(0, 10);
    return date;
  }
  if (date instanceof Date) return date.toISOString().slice(0, 10);
  return '';
};

// Map HealthRecordType to AnimalEventType
const healthTypeToEventType = (type: string) => {
  switch (type) {
    case 'Vaccination': return 'VACCINATION';
    case 'Treatment': return 'TREATMENT';
    case 'Illness': return 'ILLNESS';
    case 'Injury': return 'INJURY';
    case 'Procedure': return 'PROCEDURE';
    default: return 'OTHER';
  }
};

const createAnimalEvent = async (
  teamSlug: string,
  animalId: string,
  healthRecordType: string,
  recordDate: string | Date | undefined,
  notes?: string,
  cost?: number,
  metadata?: any
) => {
  const eventType = healthTypeToEventType(healthRecordType);
  const formattedDate = formatDate(recordDate);
  if (!formattedDate) {
    console.error('[useHealthRecords] Missing eventDate for animal event:', { animalId, healthRecordType, recordDate });
    return;
  }
  await fetch(`/api/teams/${teamSlug}/manage/animal-events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      animalId,
      eventType,
      eventDate: formattedDate,
      notes,
      cost,
      metadata,
      teamId: teamSlug,
    }),
  });
};

const deleteAnimalEventByHealthRecordId = async (teamSlug: string, healthRecordId: string) => {
  await fetch(`/api/teams/${teamSlug}/manage/animal-events`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ healthRecordId }),
  });
};

export function useHealthRecords(teamSlug: string) {
  const fetcher = (url: string) =>
    fetch(url).then(res => res.json()).then(res => res.data);

  const { data, error, mutate, isLoading } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/healthrecord` : null,
    fetcher
  );

  const createHealthRecord = async (record: any) => {
    // 1. Create health record
    const res = await fetch(`/api/teams/${teamSlug}/manage/healthrecord`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    const created = await res.json();

    // 2. Create animal event and link
    const eventRes = await fetch(`/api/teams/${teamSlug}/manage/animal-events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        animalId: record.animalId,
        eventType: record.type,
        eventDate: record.date,
        notes: record.notes,
        teamId: teamSlug,
        metadata: { healthRecordId: created.data?.id }
      }),
    });
    const event = await eventRes.json();

    // 3. Update health record with animalEventId
    await fetch(`/api/teams/${teamSlug}/manage/healthrecord`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: created.data?.id,
        animalEventId: event.data?.id
      }),
    });

    mutate();
  };

  const updateHealthRecord = async (record: any) => {
    // 1. Update health record
    await fetch(`/api/teams/${teamSlug}/manage/healthrecord`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });

    // 2. Update animal event
    if (record.animalEventId) {
      await fetch(`/api/teams/${teamSlug}/manage/animal-events`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: record.animalEventId,
          eventDate: record.date,
          eventType: record.type,
          notes: record.notes,
          teamId: teamSlug,
          metadata: { healthRecordId: record.id }
        }),
      });
    }

    mutate();
  };

  const deleteHealthRecord = async (id: string, animalEventId?: string) => {
    await fetch(`/api/teams/${teamSlug}/manage/healthrecord`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (animalEventId) {
      await fetch(`/api/teams/${teamSlug}/manage/animal-events`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: animalEventId }),
      });
    }
    mutate();
  };

  return {
    healthRecords: data,
    isLoading,
    isError: !!error,
    createHealthRecord,
    updateHealthRecord,
    deleteHealthRecord,
    mutate
  };
}
