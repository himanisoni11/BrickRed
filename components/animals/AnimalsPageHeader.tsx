import React from 'react';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import PageHeader from 'components/shared/PageHeader';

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
      <ButtonFromTheme 
        size="md"
        onClick={onAddBreed}
        outline
      >
        + Add New Breed
      </ButtonFromTheme>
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
            