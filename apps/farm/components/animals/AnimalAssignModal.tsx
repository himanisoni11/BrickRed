import React, { useState, useEffect } from 'react';
import { AnimalHM, AnimalClassification } from '@saas-monorepo/core';
import { MagnifyingGlassIcon, ChevronDownIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { CheckIcon } from '@heroicons/react/24/solid';
import ModalRightScreenWithContext from '../shared/ModalRightScreen';
import ButtonFromTheme from '../shared/ButtonFromTheme';

// Extend AnimalHM with populated relations for this modal
interface AnimalWithRelations extends AnimalHM {
  herd?: {
    id: string;
    name: string;
  };
  breed?: {
    id: string;
    name: string;
  };
}

interface AnimalAssignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAssign: (animalIds: string[]) => Promise<void>;
  animals: AnimalWithRelations[];
  targetClassification: AnimalClassification;
  isLoading?: boolean;
}

interface HerdGroup {
  id: string | null;
  name: string;
  animals: AnimalWithRelations[];
}

const AnimalAssignModal: React.FC<AnimalAssignModalProps> = ({
  isOpen,
  onClose,
  onAssign,
  animals,
  targetClassification,
  isLoading = false,
}) => {
  const [selectedAnimalIds, setSelectedAnimalIds] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedHerds, setExpandedHerds] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter animals that can be assigned to the target classification
  const eligibleAnimals = animals.filter(animal => 
    animal.classification !== targetClassification &&
    animal.status === 'Active'
  );

  // Group animals by herd
  const herdGroups: HerdGroup[] = eligibleAnimals.reduce((groups, animal) => {
    const herdId = animal.herdId || null;
    const herdName = animal.herd?.name || 'No Herd';
    
    let group = groups.find(g => g.id === herdId);
    if (!group) {
      group = { id: herdId, name: herdName, animals: [] };
      groups.push(group);
    }
    group.animals.push(animal);
    return groups;
  }, [] as HerdGroup[]);

  // Filter herds based on search term
  const filteredHerdGroups = herdGroups.map(group => ({
    ...group,
    animals: group.animals.filter(animal =>
      !searchTerm || 
      animal.tagNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (animal.name && animal.name.toLowerCase().includes(searchTerm.toLowerCase()))
    )
  })).filter(group => group.animals.length > 0);

  // Auto-expand herds if search is active
  useEffect(() => {
    if (searchTerm) {
      setExpandedHerds(new Set(filteredHerdGroups.map(group => group.id || 'no-herd')));
    }
  }, [searchTerm, filteredHerdGroups]);

  // Clear selections when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setSelectedAnimalIds(new Set());
      setSearchTerm('');
      setExpandedHerds(new Set());
    }
  }, [isOpen]);

  const handleAnimalToggle = (animalId: string) => {
    const newSelected = new Set(selectedAnimalIds);
    if (newSelected.has(animalId)) {
      newSelected.delete(animalId);
    } else {
      newSelected.add(animalId);
    }
    setSelectedAnimalIds(newSelected);
  };

  const handleHerdToggle = (herdAnimals: AnimalHM[]) => {
    const herdAnimalIds = herdAnimals.map(a => a.id);
    const allSelected = herdAnimalIds.every(id => selectedAnimalIds.has(id));
    
    const newSelected = new Set(selectedAnimalIds);
    if (allSelected) {
      // Deselect all animals in this herd
      herdAnimalIds.forEach(id => newSelected.delete(id));
    } else {
      // Select all animals in this herd
      herdAnimalIds.forEach(id => newSelected.add(id));
    }
    setSelectedAnimalIds(newSelected);
  };

  const toggleHerdExpansion = (herdId: string) => {
    const newExpanded = new Set(expandedHerds);
    if (newExpanded.has(herdId)) {
      newExpanded.delete(herdId);
    } else {
      newExpanded.add(herdId);
    }
    setExpandedHerds(newExpanded);
  };

  const handleSubmit = async () => {
    if (selectedAnimalIds.size === 0) return;
    
    setIsSubmitting(true);
    try {
      await onAssign(Array.from(selectedAnimalIds));
      onClose();
    } catch (error) {
      console.error('Error assigning animals:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getHerdSelectionState = (herdAnimals: AnimalHM[]) => {
    const herdAnimalIds = herdAnimals.map(a => a.id);
    const selectedCount = herdAnimalIds.filter(id => selectedAnimalIds.has(id)).length;
    
    if (selectedCount === 0) return 'none';
    if (selectedCount === herdAnimalIds.length) return 'all';
    return 'partial';
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString();
  };

  const selectAllAnimals = () => {
    const allEligibleIds = eligibleAnimals.map(animal => animal.id);
    setSelectedAnimalIds(new Set(allEligibleIds));
  };

  const clearAllAnimals = () => {
    setSelectedAnimalIds(new Set());
  };

  return (
    <ModalRightScreenWithContext isOpen={isOpen} onClose={onClose} width="md:w-2/5 w-full">
      <ModalRightScreenWithContext.Header>
        <ModalRightScreenWithContext.Title>
          Assign Animals to {targetClassification === 'CALF' ? 'Calves' : 'Stockers'}
        </ModalRightScreenWithContext.Title>
        <ModalRightScreenWithContext.Subtitle>
          Select animals to reclassify as {targetClassification.toLowerCase()}s. Only active animals with different classifications are shown.
        </ModalRightScreenWithContext.Subtitle>
      </ModalRightScreenWithContext.Header>
      
      <ModalRightScreenWithContext.Content>
        <div className="flex flex-col h-full">
          {/* Search Bar */}
          <div className="mb-4">
            <div className="flex items-center h-10 rounded-md border border-borderColor bg-white dark:bg-surfaceColor">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 dark:text-textColor ml-3" />
              <input
                type="search"
                placeholder="Search animals by tag number or name..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="input border-0 input-xs h-full px-3 text-sm placeholder:font-poppins placeholder:text-sm placeholder:dark:text-textColor focus:border-0 active:border-0 focus:outline-none w-full dark:bg-surfaceColor dark:text-textColor"
              />
            </div>
          </div>

          {/* Selection Summary */}
          {selectedAnimalIds.size > 0 && (
            <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
              <p className="text-sm text-blue-700 dark:text-blue-300">
                {selectedAnimalIds.size} animal{selectedAnimalIds.size !== 1 ? 's' : ''} selected for assignment
              </p>
            </div>
          )}

          {/* Animals List by Herd */}
          <div className="flex-1 overflow-y-auto space-y-3 pb-20">
            {filteredHerdGroups.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                {searchTerm ? 'No animals found matching your search.' : 'No eligible animals found.'}
                {!searchTerm && eligibleAnimals.length === 0 && (
                  <p className="text-sm mt-2">All active animals are already classified as {targetClassification.toLowerCase()}s or there are no animals.</p>
                )}
              </div>
            ) : (
              filteredHerdGroups.map((group) => {
                const herdId = group.id || 'no-herd';
                const isExpanded = expandedHerds.has(herdId);
                const selectionState = getHerdSelectionState(group.animals);

                return (
                  <div key={herdId} className="border border-borderColor rounded-lg overflow-hidden bg-white dark:bg-surfaceColor">
                    {/* Herd Header - Clickable */}
                    <div 
                      className="bg-gray-50 dark:bg-gray-800 p-4 border-b border-borderColor cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      onClick={() => toggleHerdExpansion(herdId)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center justify-center w-5 h-5">
                            {isExpanded ? (
                              <ChevronDownIcon className="w-4 h-4 text-gray-500" />
                            ) : (
                              <ChevronRightIcon className="w-4 h-4 text-gray-500" />
                            )}
                          </div>
                          <h3 className="font-medium text-gray-900 dark:text-gray-100">
                            {group.name}
                          </h3>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            ({group.animals.length} animals)
                          </span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {selectionState === 'all' && 'All selected'}
                            {selectionState === 'partial' && `${group.animals.filter(a => selectedAnimalIds.has(a.id)).length} selected`}
                            {selectionState === 'none' && 'None selected'}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleHerdToggle(group.animals);
                            }}
                            className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                              selectionState === 'all'
                                ? 'bg-primary border-primary text-white'
                                : selectionState === 'partial'
                                ? 'bg-primary/50 border-primary text-white'
                                : 'border-gray-300 dark:border-gray-600 hover:border-primary'
                            }`}
                          >
                            {(selectionState === 'all' || selectionState === 'partial') && (
                              <CheckIcon className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Animals in Herd */}
                    {isExpanded && (
                      <div className="divide-y divide-borderColor">
                        {group.animals.map((animal) => {
                          const isSelected = selectedAnimalIds.has(animal.id);
                          
                          return (
                            <div
                              key={animal.id}
                              className={`p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer ${
                                isSelected ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                              }`}
                              onClick={() => handleAnimalToggle(animal.id)}
                            >
                              <div className="flex items-center space-x-3">
                                <button
                                  type="button"
                                  className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                                    isSelected
                                      ? 'bg-primary border-primary text-white'
                                      : 'border-gray-300 dark:border-gray-600 hover:border-primary'
                                  }`}
                                >
                                  {isSelected && <CheckIcon className="w-3 h-3" />}
                                </button>
                                <div className="flex-1">
                                  <div className="font-medium text-gray-900 dark:text-gray-100">
                                    {animal.tagNumber}
                                    {animal.name && <span className="ml-2 text-gray-600 dark:text-gray-400">({animal.name})</span>}
                                  </div>
                                  <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                    {animal.sex} • Born {formatDate(animal.dateOfBirth)}
                                    {animal.classification && (
                                      <span className="ml-2">
                                        • {animal.classification.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                                      </span>
                                    )}
                                    {animal.breed?.name && (
                                      <span className="ml-2">• {animal.breed.name}</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </ModalRightScreenWithContext.Content>

      <ModalRightScreenWithContext.Footer className="border-t pt-4 border-borderColor fixed bottom-4 right-0 bg-white dark:bg-surfaceColor w-full md:w-2/5 px-4">
        <ButtonFromTheme
          type="button"
          outline
          onClick={onClose}
          className="flex-1"
          disabled={isSubmitting}
        >
          Cancel
        </ButtonFromTheme>
        
        <ButtonFromTheme
          type="button"
          onClick={handleSubmit}
          disabled={selectedAnimalIds.size === 0 || isSubmitting}
          loading={isSubmitting}
          className="flex-1"
        >
          Assign {selectedAnimalIds.size} Animal{selectedAnimalIds.size !== 1 ? 's' : ''}
        </ButtonFromTheme>
      </ModalRightScreenWithContext.Footer>
    </ModalRightScreenWithContext>
  );
};

export default AnimalAssignModal;
