import { useRouter } from 'next/router';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useHerds } from 'hooks/herdManagement/useHerds';
import { useState } from 'react';
import { PencilIcon, TrashIcon, PlusIcon, ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';
import PageHeader from 'components/shared/PageHeader';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import EmptyHerdState from 'components/herds/EmptyHerdState';
import { Loading } from 'components/shared';

interface HerdFormData {
  name: string;
  description?: string;
}

interface AnimalData {
  id: string;
  tagNumber: string;
  name?: string;
  sex: string;
  dateOfBirth: string;
  status: string;
  currentWeight?: number;
  imageUrl?: string;
}

interface HerdData {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  animals: AnimalData[];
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
  const [expandedHerds, setExpandedHerds] = useState<{[key: string]: boolean}>({});

  const toggleHerdExpansion = (herdId: string) => {
    setExpandedHerds(prev => ({
      ...prev,
      [herdId]: !prev[herdId]
    }));
  };

  if (!teamSlug) return null;

  if (isLoading) return <Loading />;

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

  const viewAnimalDetails = (animalId: string) => {
    router.push(`/teams/${teamSlug}/manage/animals/${animalId}`);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString();
  };

  return (
    <div className="space-y-3 sm:space-y-4 h-full flex flex-col py-4 sm:py-5 px-3 sm:px-4 lg:px-8">
      {/* Header section */}
      <PageHeader title="Herds" backUrl={`/teams/${teamSlug}/manage`}>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-2">
          <ButtonFromTheme 
            size="md"
            onClick={() => router.push(`/teams/${teamSlug}/manage/animals`)}
            outline
            className="text-sm px-3 sm:px-4"
          >
            <span className="hidden sm:inline">+ Add Animals</span>
            <span className="sm:hidden">+ Animals</span>
          </ButtonFromTheme>
          <ButtonFromTheme 
            size="md"
            onClick={() => setIsFormVisible(true)}
            className="text-sm px-3 sm:px-4"
          >
            <span className="hidden sm:inline">+ Add New Herd</span>
            <span className="sm:hidden">+ Herd</span>
          </ButtonFromTheme>
        </div>
      </PageHeader>

      {/* Form */}
      {isFormVisible && (
        <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-lg sm:rounded-[20px] p-4 sm:p-6">
          <h2 className="text-lg font-semibold text-textColor mb-4">
            {editId ? 'Edit Herd' : 'Add New Herd'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-textColor mb-2">
                Herd Name *
              </label>
              <input
                id="name"
                type="text"
                placeholder="Enter herd name"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="w-full p-3 text-sm border border-borderColor rounded-md bg-backgroundColor dark:bg-surfaceColor text-textColor placeholder-disabledTextColor focus:outline-none focus:ring-2 focus:ring-primaryColor focus:border-transparent"
                required
              />
            </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-textColor mb-2">
                Description
              </label>
              <textarea
                id="description"
                placeholder="Enter herd description (optional)"
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                rows={3}
                className="w-full p-3 text-sm border border-borderColor rounded-md bg-backgroundColor dark:bg-surfaceColor text-textColor placeholder-disabledTextColor focus:outline-none focus:ring-2 focus:ring-primaryColor focus:border-transparent"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <ButtonFromTheme
                type="submit"
                disabled={isSubmitting}
                size="md"
                className="text-sm px-3"
              >
                {isSubmitting ? 'Saving...' : editId ? 'Update Herd' : 'Add Herd'}
              </ButtonFromTheme>
              <ButtonFromTheme
                type="button"
                onClick={handleCancel}
                outline
                size="md"
                className="text-sm px-3"
              >
                Cancel
              </ButtonFromTheme>
            </div>
          </form>
        </div>
      )}

      {/* Herds List */}
      <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-lg sm:rounded-[20px] overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-borderColor">
          <h2 className="text-lg font-semibold text-textColor">
            All Herds ({herds?.length || 0})
          </h2>
        </div>
        
        {herds && herds.length > 0 ? (
          <div className="divide-y divide-borderColor">
            {herds.map((herd: HerdData) => (
              <div key={herd.id} className="p-4 sm:p-5 hover:bg-backgroundColor dark:hover:bg-surfaceColor/50 transition-colors duration-200">
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center mb-2">
                      <h3 className="font-medium text-textColor text-base truncate">{herd.name}</h3>
                      <button 
                        className="ml-2 p-1 text-textColor hover:bg-backgroundColor dark:hover:bg-surfaceColor rounded-md"
                        onClick={() => toggleHerdExpansion(herd.id)}
                      >
                        {expandedHerds[herd.id] ? 
                          <ChevronUpIcon className="h-4 w-4" /> : 
                          <ChevronDownIcon className="h-4 w-4" />
                        }
                      </button>
                      <span className="ml-2 text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full">
                        {herd.animals?.length || 0}
                      </span>
                    </div>
                    {herd.description && (
                      <p className="text-sm text-disabledTextColor mb-2 truncate">{herd.description}</p>
                    )}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs text-disabledTextColor">
                      <span>Created: {formatDate(herd.createdAt)}</span>
                      {herd.updatedAt !== herd.createdAt && (
                        <span>Updated: {formatDate(herd.updatedAt)}</span>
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
                
                {/* Animals Section - Collapsible */}
                {expandedHerds[herd.id] && (
                  <div className="mt-4 bg-gray-50 dark:bg-surfaceColor/30 rounded-lg p-3">
                    <h4 className="text-sm font-medium text-textColor mb-3">Animals in this herd</h4>
                    
                    {herd.animals && herd.animals.length > 0 ? (
                      <div className="max-h-64 overflow-y-auto overflow-x-auto">
                        <table className="min-w-full text-sm">
                          <thead>
                            <tr className="text-left text-disabledTextColor border-b border-borderColor">
                              <th className="pb-2 pr-3">Tag #</th>
                              <th className="pb-2 pr-3 hidden sm:table-cell">Name</th>
                              <th className="pb-2 pr-3">Sex</th>
                              <th className="pb-2 pr-3 hidden sm:table-cell">DOB</th>
                              <th className="pb-2 pr-3">Status</th>
                              <th className="pb-2 pr-3 hidden sm:table-cell">Weight</th>
                            </tr>
                          </thead>
                          <tbody>
                            {herd.animals.map((animal) => (
                              <tr 
                                key={animal.id} 
                                className="hover:bg-backgroundColor dark:hover:bg-surfaceColor/80 cursor-pointer"
                                onClick={() => viewAnimalDetails(animal.id)}
                              >
                                <td className="py-2 pr-3">{animal.tagNumber}</td>
                                <td className="py-2 pr-3 hidden sm:table-cell">{animal.name || '-'}</td>
                                <td className="py-2 pr-3">{animal.sex}</td>
                                <td className="py-2 pr-3 hidden sm:table-cell">{formatDate(animal.dateOfBirth)}</td>
                                <td className="py-2 pr-3">
                                  <span className={`px-2 py-1 rounded-full text-xs ${
                                    animal.status === 'Active' 
                                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                                      : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400'
                                  }`}>
                                    {animal.status}
                                  </span>
                                </td>
                                <td className="py-2 pr-3 hidden sm:table-cell">{animal.currentWeight ? `${animal.currentWeight} lbs` : '-'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-disabledTextColor text-sm">No animals in this herd yet.</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <EmptyHerdState 
            onAddHerd={() => setIsFormVisible(true)} 
            hasFilters={false}
          />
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

