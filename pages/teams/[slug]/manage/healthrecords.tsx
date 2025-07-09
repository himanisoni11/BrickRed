import { useRouter } from 'next/router';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useHealthRecords } from 'hooks/herdManagement/useHealthRecords';
import { useState } from 'react';

export default function HealthRecordsPage() {
  const router = useRouter();
  const { slug } = router.query;
  const teamSlug = Array.isArray(slug) ? slug[0] : slug;
  const { healthRecords, isLoading, isError, createHealthRecord, updateHealthRecord, deleteHealthRecord } = useHealthRecords(teamSlug as string);

  const [form, setForm] = useState<any>({});
  const [editId, setEditId] = useState<string | null>(null);

  if (!teamSlug) return null;
  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Error loading health records</div>;

  return (
    <div>
      <h1>Health Records</h1>
      <form
        onSubmit={async e => {
          e.preventDefault();
          if (editId) {
            await updateHealthRecord({ ...form, id: editId });
            setEditId(null);
          } else {
            await createHealthRecord(form);
          }
          setForm({});
        }}
      >
        <input
          placeholder="Animal ID"
          value={form.animalId || ''}
          onChange={e => setForm(f => ({ ...f, animalId: e.target.value }))}
        />
        <input
          placeholder="Type"
          value={form.type || ''}
          onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
        />
        <button type="submit">{editId ? 'Update' : 'Add'} Health Record</button>
        {editId && <button type="button" onClick={() => { setEditId(null); setForm({}); }}>Cancel</button>}
      </form>
      <ul>
        {healthRecords?.map((record: any) => (
          <li key={record.id}>
            {record.animalId} {record.type}{' '}
            <button onClick={() => { setEditId(record.id); setForm(record); }}>Edit</button>
            <button onClick={() => deleteHealthRecord(record.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(locale ? await serverSideTranslations(locale, ['common']) : {}),
    },
  };
}
