// import { useRouter } from 'next/router';
// import { GetServerSidePropsContext } from 'next';
// import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
// import { useWeightRecords } from 'hooks/herdManagement/useWeightRecords';
// import { useState } from 'react';

// export default function WeightRecordsPage() {
//   const router = useRouter();
//   const { slug } = router.query;
//   const teamSlug = Array.isArray(slug) ? slug[0] : slug;
//   const { weightRecords, isLoading, isError, createWeightRecord, updateWeightRecord, deleteWeightRecord } = useWeightRecords(teamSlug as string);

//   const [form, setForm] = useState<any>({});
//   const [editId, setEditId] = useState<string | null>(null);

//   if (!teamSlug) return null;
//   if (isLoading) return <div>Loading...</div>;
//   if (isError) return <div>Error loading weight records</div>;

//   return (
//     <div>
//       <h1>Weight Records</h1>
//       <form
//         onSubmit={async e => {
//           e.preventDefault();
//           if (editId) {
//             await updateWeightRecord({ ...form, id: editId });
//             setEditId(null);
//           } else {
//             await createWeightRecord(form);
//           }
//           setForm({});
//         }}
//       >
//         <input
//           placeholder="Animal ID"
//           value={form.animalId || ''}
//           onChange={e => setForm(f => ({ ...f, animalId: e.target.value }))}
//         />
//         <input
//           placeholder="Weight (lbs)"
//           value={form.weightLbs || ''}
//           onChange={e => setForm(f => ({ ...f, weightLbs: e.target.value }))}
//         />
//         <button type="submit">{editId ? 'Update' : 'Add'} Weight Record</button>
//         {editId && <button type="button" onClick={() => { setEditId(null); setForm({}); }}>Cancel</button>}
//       </form>
//       <ul>
//         {weightRecords?.map((record: any) => (
//           <li key={record.id}>
//             {record.animalId} {record.weightLbs}{' '}
//             <button onClick={() => { setEditId(record.id); setForm(record); }}>Edit</button>
//             <button onClick={() => deleteWeightRecord(record.id)}>Delete</button>
//           </li>
//         ))}
//       </ul>
//     </div>
//   );
// }

// export async function getServerSideProps({
//   locale,
// }: GetServerSidePropsContext) {
//   return {
//     props: {
//       ...(locale ? await serverSideTranslations(locale, ['common']) : {}),
//     },
//   };
// }
