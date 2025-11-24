import React from 'react';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import SecondaryButtonFromTheme from 'components/shared/SecondaryButtonFromTheme';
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
            