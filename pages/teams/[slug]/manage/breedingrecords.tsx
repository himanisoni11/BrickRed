import { useRouter } from 'next/router';
import { useBreedingRecords } from 'hooks/herdManagement/useBreedingRecords';
import { useState } from 'react';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

export default function BreedingRecordsPage() {
  const router = useRouter();
  const { slug } = router.query;
  const teamSlug = Array.isArray(slug) ? slug[0] : slug;
  const { breedingRecords, isLoading, isError, createBreedingRecord, updateBreedingRecord, deleteBreedingRecord } = useBreedingRecords(teamSlug as string);

  const [form, setForm] = useState<any>({});
  const [editId, setEditId] = useState<string | null>(null);

  if (!teamSlug) return null;
  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Error loading breeding records</div>;

  return (
    <div>
      <h1>Breeding Records</h1>
      <form
        onSubmit={async e => {
          e.preventDefault();
          if (editId) {
            await updateBreedingRecord({ ...form, id: editId });
            setEditId(null);
          } else {
            await createBreedingRecord(form);
          }
          setForm({});
        }}
      >
        <input
          placeholder="Cow ID"
          value={form.cowId || ''}
          onChange={e => setForm(f => ({ ...f, cowId: e.target.value }))}
        />
        <input
          placeholder="Sire ID"
          value={form.sireId || ''}
          onChange={e => setForm(f => ({ ...f, sireId: e.target.value }))}
        />
        <button type="submit">{editId ? 'Update' : 'Add'} Breeding Record</button>
        {editId && <button type="button" onClick={() => { setEditId(null); setForm({}); }}>Cancel</button>}
      </form>
      <ul>
        {breedingRecords?.map((record: any) => (
          <li key={record.id}>
            {record.cowId} {record.sireId}{' '}
            <button onClick={() => { setEditId(record.id); setForm(record); }}>Edit</button>
            <button onClick={() => deleteBreedingRecord(record.id)}>Delete</button>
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