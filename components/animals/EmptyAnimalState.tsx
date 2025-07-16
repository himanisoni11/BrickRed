import React from 'react';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import { TbHorse } from "react-icons/tb";

interface EmptyAnimalStateProps {
  onAddAnimal?: () => void;
  primaryColor?: string;
  hasFilters?: boolean;
}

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
          {onAddAnimal && (
            <button
              onClick={onAddAnimal}
              className="hover:underline cursor-pointer font-medium transition-colors duration-200"
              style={{ 
                color: primaryColor || '#17355D'
              }}
              onMouseEnter={(e) => {
                // Make the color darker on hover
                const currentColor = primaryColor || '#17355D';
                // Convert hex to RGB and darken by reducing brightness
                const hex = currentColor.replace('#', '');
                const r = parseInt(hex.substr(0, 2), 16);
                const g = parseInt(hex.substr(2, 2), 16);
                const b = parseInt(hex.substr(4, 2), 16);
                
                // Darken by 20%
                const darkerR = Math.round(r * 0.8);
                const darkerG = Math.round(g * 0.8);
                const darkerB = Math.round(b * 0.8);
                
                e.currentTarget.style.color = `rgb(${darkerR}, ${darkerG}, ${darkerB})`;
              }}
              onMouseLeave={(e) => {
                // Reset to original color
                e.currentTarget.style.color = primaryColor || '#17355D';
              }}
            >
              add a new animal
            </button>
          )}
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

export default EmptyAnimalState;
