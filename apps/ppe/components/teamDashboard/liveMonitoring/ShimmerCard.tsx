import React from 'react';

const ShimmerCard: React.FC = () => {
  return (
    <div
      className="border rounded-lg overflow-hidden"
      style={{
        background: 'var(--surface-color)',
        border: '1.5px solid var(--border-color)',
      }}
    >
      {/* Camera image area shimmer */}
      <div
        className="h-48 relative overflow-hidden"
        style={{ background: 'var(--surface-color)' }}
      >
        <div className="absolute inset-0 shimmer-effect"></div>
      </div>

      {/* Content area shimmer */}
      <div
        className="p-5 border-t"
        style={{
          background: 'var(--background-color)',
          borderTop: '1.5px solid var(--border-color)',
        }}
      >
        <div className="flex flex-col gap-2">
          {/* Title shimmer */}
          <div className="h-5 w-4/5 rounded shimmer-effect"
            style={{ background: 'var(--surface-color)' }}
          ></div>

          {/* Subtitle shimmer */}
          <div className="h-4 w-3/5 rounded shimmer-effect mt-1"
            style={{ background: 'var(--surface-color)' }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default ShimmerCard;
