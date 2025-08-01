import React from 'react';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import { TbHorse } from "react-icons/tb";

interface EmptyAnimalStateProps {
  onAddAnimal?: () => void;
  primaryColor?: string;
  hasFilters?: boolean;
  animalType?: 'calf' | 'stocker' | 'general';
}

<<<<<<< HEAD
const EmptyAnimalState: React.FC<EmptyAnimalStateProps> = ({ 
  onAddAnimal, 
  primaryColor, 
  hasFilters = false, 
  animalType = 'general' 
}) => {
  const getContent = () => {
    if (animalType === 'calf') {
      return {
        noAnimalsTitle: 'No calves left',
        noAnimalsText: 'Assign your first calf to start managing calves',
        noFiltersTitle: 'No calves yet',
        noFiltersText: 'Create your first calf to start managing your livestock',
        buttonText: '+ Add Your First Calf',
        linkText: 'add a new calf'
      };
    } else if (animalType === 'stocker') {
      return {
        noAnimalsTitle: 'No stockers left',
        noAnimalsText: 'Assign your first stocker to start managing stockers',
        noFiltersTitle: 'No stockers yet',
        noFiltersText: 'Create your first stocker to start managing your livestock',
        buttonText: '+ Add Your First Stocker',
        linkText: 'add a new stocker'
      };
    } else {
      return {
        noAnimalsTitle: 'No animals found',
        noAnimalsText: 'No animals match your current filters. Try adjusting your search criteria',
        noFiltersTitle: 'No animals yet',
        noFiltersText: 'Create your first animal to start managing your livestock',
        buttonText: '+ Add Your First Animal',
        linkText: 'add a new animal'
      };
    }
  };

  const content = getContent();

  return (
    <div className="p-8 text-center">
      <div className="text-headerColor mb-4">
        <TbHorse className="h-12 w-12 mx-auto mb-4" strokeWidth={1.5} />
      </div>
      {hasFilters ? (
        <>
          <h3 className="text-lg font-medium text-textColor mb-2">{content.noAnimalsTitle}</h3>
          <p className="text-disabledTextColor mb-4">
            {content.noAnimalsText}
            {onAddAnimal && animalType === 'general' && (
              <>
                {' or '}
                <button
                  onClick={onAddAnimal}
                  className="hover:underline cursor-pointer font-medium transition-colors duration-200"
                  style={{ 
                    color: primaryColor || '#17355D'
                  }}
                  onMouseEnter={(e) => {
                    const currentColor = primaryColor || '#17355D';
                    const hex = currentColor.replace('#', '');
                    const r = parseInt(hex.substr(0, 2), 16);
                    const g = parseInt(hex.substr(2, 2), 16);
                    const b = parseInt(hex.substr(4, 2), 16);
                    
                    const darkerR = Math.round(r * 0.8);
                    const darkerG = Math.round(g * 0.8);
                    const darkerB = Math.round(b * 0.8);
                    
                    e.currentTarget.style.color = `rgb(${darkerR}, ${darkerG}, ${darkerB})`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = primaryColor || '#17355D';
                  }}
                >
                  {content.linkText}
                </button>
              </>
            )}
          </p>
        </>
      ) : (
        <>
          <h3 className="text-lg font-medium text-headerColor mb-2">{content.noFiltersTitle}</h3>
          <p className="text-textColor mb-4">
            {content.noFiltersText}
          </p>
=======
const EmptyAnimalState: React.FC<EmptyAnimalStateProps> = ({ onAddAnimal, primaryColor, hasFilters = false }) => (
  <div className="p-8 text-center">
    <div className="text-headerColor mb-4">
      {/* Replace SVG paths with the imported TbHorse icon */}
      <TbHorse className="h-12 w-12 mx-auto mb-4" strokeWidth={1.5} />
    </div>
    {hasFilters ? (
      <>
        <h3 className="text-lg font-medium text-textColor mb-2">No animals found</h3>
        <p className="text-disabledTextColor mb-4">
          No animals match your current filters. Try adjusting your search criteria or{' '}
>>>>>>> deployment-farm
          {onAddAnimal && (
            <ButtonFromTheme
              onClick={onAddAnimal}
              size="md"
              className="mx-auto"
            >
              {content.buttonText}
            </ButtonFromTheme>
          )}
<<<<<<< HEAD
        </>
      )}
    </div>
  );
};
=======
        </p>
      </>
    ) : (
      <>
        <h3 className="text-lg font-medium text-headerColor mb-2">No animals yet</h3>
        <p className="text-textColor mb-4">
          Create your first animal to start managing your livestock
        </p>
        {onAddAnimal && (
          <ButtonFromTheme
            onClick={onAddAnimal}
            size="md"
            className="mx-auto"
          >
            + Add Your First Animal
          </ButtonFromTheme>
        )}
      </>
    )}
  </div>
);
>>>>>>> deployment-farm

export default EmptyAnimalState;
