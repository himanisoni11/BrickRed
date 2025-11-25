import React from 'react';
import PageHeader from '../shared/PageHeader';
import SecondaryButtonFromTheme from '../shared/SecondaryButtonFromTheme';
import ButtonFromTheme from '../shared/ButtonFromTheme';

interface AnimalsPageHeaderProps {
  teamSlug: string;
  onAddAnimal: () => void;
  onAddBreed: () => void;
}

const AnimalsPageHeader: React.FC<AnimalsPageHeaderProps> = ({ 
  teamSlug, 
  onAddAnimal,
  onAddBreed
}) => {
  return (
    <PageHeader 
      title="Animals" 
      backUrl={`/teams/${teamSlug}/manage`}
    >
      <SecondaryButtonFromTheme 
        size="md"
        onClick={onAddBreed}
      >
        + Add New Breed
      </SecondaryButtonFromTheme>
      <ButtonFromTheme 
        size="md"
        onClick={onAddAnimal}
      >
        + Add New Animal
      </ButtonFromTheme>
    </PageHeader>
  );
};

export default AnimalsPageHeader;
            