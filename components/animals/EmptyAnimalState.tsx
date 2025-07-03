import React from 'react';

const EmptyAnimalState: React.FC = () => (
  <div className="text-center py-12 text-disabledTextColor">
    <p className="text-md">No animals found. Add a new animal or adjust filters.</p>
  </div>
);

export default EmptyAnimalState;
