import { useRouter } from 'next/router';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useHerds } from 'hooks/herdManagement/useHerds';
import { useState } from 'react';
import { PencilIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';

interface HerdFormData {
  name: string;
  description?: string;
}

export default function HerdsPage() {
  const router = useRouter();
  const { slug } = router.query;
  const teamSlug = Array.isArray(slug) ? slug[0] : slug;
  const { herds, isLoading, isError, createHerd, updateHerd, deleteHerd } = useHerds(teamSlug as string);

  const [form, setForm] = useState<HerdFormData>({ name: '', description: '' });
  const [editId, setEditId] = useState<string | null>(null);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!teamSlug) return null;

  if (isLoading) return (
    <div className="flex justify-center items-center p-8 text-textColor h-screen">
      <div className="animate-pulse">Loading herds...</div>
    </div>
  );

  if (isError) return (
    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-4 rounded-md mx-8 my-4">
      Error loading herds
    </div>
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      alert('Herd name is required');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editId) {
        await updateHerd({ ...form, id: editId });
        setEditId(null);
      } else {
        await createHerd(form);
      }
      setForm({ name: '', description: '' });
      setIsFormVisible(false);
    } catch (error) {
      console.error('Error saving herd:', error);
      alert('Error saving herd. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (herd: any) => {
    setEditId(herd.id);
    setForm({ name: herd.name, description: herd.description || '' });
    setIsFormVisible(true);
  };

  const handleCancel = () => {
    setEditId(null);
    setForm({ name: '', description: '' });
    setIsFormVisible(false);
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete the herd "${name}"?`)) {
      try {
        await deleteHerd(id);
      } catch (error) {
        console.error('Error deleting herd:', error);
        alert('Error deleting herd. Please try again.');
      }
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col py-5 lg:px-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-textColor">Herds</h1>
          <p className="text-sm text-disabledTextColor mt-1">
            Manage your livestock herds and groupings
          </p>
        </div>
        <button
          onClick={() => setIsFormVisible(true)}
          className="flex items-center gap-2 bg-primaryColor hover:bg-primaryColorHover text-white px-4 py-2 rounded-md transition-colors duration-200"
        >
          <PlusIcon className="h-5 w-5" />
          Add Herd
        </button>
      </div>

      {/* Form */}
      {isFormVisible && (
        <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-lg p-6">
          <h2 className="text-lg font-semibold text-textColor mb-4">
            {editId ? 'Edit Herd' : 'Add New Herd'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-textColor mb-1">
                Herd Name *
              </label>
              <input
                id="name"
                type="text"
                placeholder="Enter herd name"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="w-full p-3 border border-borderColor rounded-md bg-backgroundColor dark:bg-surfaceColor text-textColor placeholder-disabledTextColor focus:outline-none focus:ring-2 focus:ring-primaryColor focus:border-transparent"
                required
              />
            </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-textColor mb-1">
                Description
              </label>
              <textarea
                id="description"
                placeholder="Enter herd description (optional)"
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                rows={3}
                className="w-full p-3 border border-borderColor rounded-md bg-backgroundColor dark:bg-surfaceColor text-textColor placeholder-disabledTextColor focus:outline-none focus:ring-2 focus:ring-primaryColor focus:border-transparent"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 bg-primaryColor hover:bg-primaryColorHover disabled:bg-disabledTextColor text-white px-4 py-2 rounded-md transition-colors duration-200"
              >
                {isSubmitting ? 'Saving...' : editId ? 'Update Herd' : 'Add Herd'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 border border-borderColor text-textColor hover:bg-backgroundColor dark:hover:bg-surfaceColor rounded-md transition-colors duration-200"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Herds List */}
      <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-lg overflow-hidden">
        <div className="p-4 border-b border-borderColor">
          <h2 className="text-lg font-semibold text-textColor">
            All Herds ({herds?.length || 0})
          </h2>
        </div>
        
        {herds && herds.length > 0 ? (
          <div className="divide-y divide-borderColor">
            {herds.map((herd: any) => (
              <div key={herd.id} className="p-4 hover:bg-backgroundColor dark:hover:bg-surfaceColor/50 transition-colors duration-200">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-medium text-textColor">{herd.name}</h3>
                    {herd.description && (
                      <p className="text-sm text-disabledTextColor mt-1">{herd.description}</p>
                    )}
                    <div className="flex items-center gap-4 mt-2 text-xs text-disabledTextColor">
                      <span>Created: {new Date(herd.createdAt).toLocaleDateString()}</span>
                      {herd.updatedAt !== herd.createdAt && (
                        <span>Updated: {new Date(herd.updatedAt).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => handleEdit(herd)}
                      className="p-2 text-textColor hover:text-primaryColor hover:bg-backgroundColor dark:hover:bg-surfaceColor rounded-md transition-colors duration-200"
                      title="Edit herd"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(herd.id, herd.name)}
                      className="p-2 text-textColor hover:text-red-500 hover:bg-backgroundColor dark:hover:bg-surfaceColor rounded-md transition-colors duration-200"
                      title="Delete herd"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center">
            <div className="text-disabledTextColor mb-4">
              <svg className="h-12 w-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-textColor mb-2">No herds yet</h3>
            <p className="text-disabledTextColor mb-4">
              Create your first herd to start organizing your livestock
            </p>
            <button
              onClick={() => setIsFormVisible(true)}
              className="flex items-center gap-2 bg-primaryColor hover:bg-primaryColorHover text-white px-4 py-2 rounded-md transition-colors duration-200 mx-auto"
            >
              <PlusIcon className="h-5 w-5" />
              Add Your First Herd
            </button>
          </div>
        )}
      </div>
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
