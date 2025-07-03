import { useRouter } from 'next/router';
import { useHerds } from 'hooks/herdManagement/useHerds';
import { useState } from 'react';

export default function HerdsPage() {
  const router = useRouter();
  const { slug } = router.query;
  const teamSlug = Array.isArray(slug) ? slug[0] : slug;
  const { herds, isLoading, isError, createHerd, updateHerd, deleteHerd } = useHerds(teamSlug as string);

  const [form, setForm] = useState<any>({});
  const [editId, setEditId] = useState<string | null>(null);

  if (!teamSlug) return null;
  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Error loading herds</div>;

  return (
    <div>
      <h1>Herds</h1>
      <form
        onSubmit={async e => {
          e.preventDefault();
          if (editId) {
            await updateHerd({ ...form, id: editId });
            setEditId(null);
          } else {
            await createHerd(form);
          }
          setForm({});
        }}
      >
        <input
          placeholder="Name"
          value={form.name || ''}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
        />
        <button type="submit">{editId ? 'Update' : 'Add'} Herd</button>
        {editId && <button type="button" onClick={() => { setEditId(null); setForm({}); }}>Cancel</button>}
      </form>
      <ul>
        {herds?.map((herd: any) => (
          <li key={herd.id}>
            {herd.name}{' '}
            <button onClick={() => { setEditId(herd.id); setForm(herd); }}>Edit</button>
            <button onClick={() => deleteHerd(herd.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
