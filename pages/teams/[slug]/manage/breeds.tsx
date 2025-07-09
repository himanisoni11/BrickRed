import { useRouter } from 'next/router';
import { useBreeds } from 'hooks/herdManagement/useBreeds';
import { useState } from 'react';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

export default function BreedsPage() {
  const router = useRouter();
  const { slug } = router.query;
  const teamSlug = Array.isArray(slug) ? slug[0] : slug;
  const { breeds, isLoading, isError, createBreed, updateBreed, deleteBreed } = useBreeds(teamSlug as string);

  const [form, setForm] = useState<any>({});
  const [editId, setEditId] = useState<string | null>(null);

  if (!teamSlug) return null;
  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Error loading breeds</div>;

  return (
    <div>
      <h1>Breeds</h1>
      <form
        onSubmit={async e => {
          e.preventDefault();
          if (editId) {
            await updateBreed({ ...form, id: editId });
            setEditId(null);
          } else {
            await createBreed(form);
          }
          setForm({});
        }}
      >
        <input
          placeholder="Name"
          value={form.name || ''}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
        />
        <button type="submit">{editId ? 'Update' : 'Add'} Breed</button>
        {editId && <button type="button" onClick={() => { setEditId(null); setForm({}); }}>Cancel</button>}
      </form>
      <ul>
        {breeds?.map((breed: any) => (
          <li key={breed.id}>
            {breed.name}{' '}
            <button onClick={() => { setEditId(breed.id); setForm(breed); }}>Edit</button>
            <button onClick={() => deleteBreed(breed.id)}>Delete</button>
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