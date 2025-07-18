import React, { useRef, useState } from 'react';
import { PiCow } from "react-icons/pi";

interface BatchCarouselProps {
  herds: { value: string; label: string; description?: string; totalAnimals?: number }[];
  selectedHerd: string;
  onSelectHerd: (herdId: string) => void;
}

const BatchCarousel: React.FC<BatchCarouselProps> = ({ herds, selectedHerd, onSelectHerd }) => {


  // If no selectedHerd but herds exist, default to first herd
  React.useEffect(() => {
    if ((!selectedHerd || herds.findIndex(h => h.value === selectedHerd) === -1) && herds.length > 0) {
      onSelectHerd(herds[0].value);
    }
    // Only run when herds or selectedHerd changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [herds, selectedHerd]);


  const [animating, setAnimating] = useState(false);
  const [direction, setDirection] = useState<'left' | 'right' | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const selectedIdx = herds.findIndex(h => h.value === selectedHerd);

  // Looping goTo with animation
  const goTo = (idx: number, dir?: 'left' | 'right') => {
    if (herds.length === 0 || animating) return;
    let newIdx = idx;
    if (idx < 0) newIdx = herds.length - 1;
    if (idx >= herds.length) newIdx = 0;
    
    setDirection(dir || null);
    setAnimating(true);
    
    // Set offset for sliding direction (33.333% = width of one tile)
    if (dir === 'left') {
      setOffset(33.333); // Slide right to show left item
    } else if (dir === 'right') {
      setOffset(-33.333); // Slide left to show right item
    }
    
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      onSelectHerd(herds[newIdx].value);
      setOffset(0); // Reset offset after changing herd
      setAnimating(false);
      setDirection(null);
    }, 350); // match transition duration
  };

  // For visual: show 5 items (2 hidden on each side, 3 visible)
  const getDisplayHerds = () => {
    if (herds.length === 0) return [];
    if (herds.length === 1) return [herds[0], herds[0], herds[0], herds[0], herds[0]];
    if (herds.length === 2) {
      // For 2 herds, center (index 1) is always the selected one
      const center = herds[selectedIdx];
      const other = herds[1 - selectedIdx];
      return [other, center, other, center, other];
    }
    // Normal: 3 or more - create sliding window
    const leftLeft = herds[(selectedIdx - 2 + herds.length) % herds.length];
    const left = herds[(selectedIdx - 1 + herds.length) % herds.length];
    const center = herds[selectedIdx];
    const right = herds[(selectedIdx + 1) % herds.length];
    const rightRight = herds[(selectedIdx + 2) % herds.length];
    return [leftLeft, left, center, right, rightRight];
  };
  const displayHerds = getDisplayHerds();

  // Debug: log the center herd to verify it matches selectedHerd
  React.useEffect(() => {
    if (displayHerds.length > 1) {
      console.log('Center herd:', displayHerds[1]?.value, 'Selected herd:', selectedHerd);
    }
  }, [displayHerds, selectedHerd]);

  // For smooth sliding: track offset (in terms of tile widths)
  const [offset, setOffset] = useState(0);
  React.useEffect(() => {
    if (!animating) setOffset(0);
  }, [animating, selectedIdx]);

  return (
    <div className="flex flex-col items-center w-full">
      <div
        className="carousel w-full max-w-2xl mx-auto flex justify-center items-center overflow-hidden"
        style={{ minHeight: 260, position: 'relative', height: 260 }}
      >
        <div
          className="flex w-full h-full"
          style={{
            transition: 'transform 0.35s cubic-bezier(0.4,0,0.2,1)',
            transform: `translateX(${offset}%)`,
          }}
        >
          {displayHerds.map((herd, idx) => {
            if (!herd) return null;
            // Center is always index 1
            const isCenter = idx === 1;
            return (
              <div
                key={herd.value + '-' + idx}
                className={`carousel-item flex flex-col items-center justify-center w-1/3 transition-all duration-300 ${isCenter ? 'scale-110 z-10' : 'opacity-60 scale-90'}`}
                style={{ minWidth: 220, maxWidth: 320, cursor: isCenter ? 'default' : 'pointer' }}
                onClick={() => {
                  if (!isCenter && !animating) onSelectHerd(herd.value);
                }}
              >
                <div className={`rounded-xl border border-black ${isCenter ? 'bg-white shadow-lg' : 'bg-indigo-200'} flex flex-col items-center justify-center`} style={{ width: 200, height: 180 }}>
                  {isCenter && (
                    <PiCow size={48} className="mx-auto mb-1 text-primaryColor" />
                  )}
                  {/* Summary info */}
                  <div className="mt-2 text-xs text-gray-700 w-full px-2 text-center">
                    <div>Total: <span className="font-semibold">{herd.totalAnimals ?? 0}</span> animals</div>
                    {herd.description && (
                      <div className="truncate" title={herd.description}>{herd.description}</div>
                    )}
                  </div>
                </div>
                <div className="mt-2 text-center text-base font-semibold text-headerColor w-full truncate" title={herd.label}>{herd.label}</div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <button
          className="btn btn-xs btn-circle"
          onClick={() => goTo(selectedIdx - 1, 'left')}
          disabled={animating}
        >
          ❮
        </button>
        <button
          className="btn btn-xs btn-circle"
          onClick={() => goTo(selectedIdx + 1, 'right')}
          disabled={animating}
        >
          ❯
        </button>
      </div>
      <div className="flex justify-center gap-1 mt-2">
        {herds.map((_, idx) => (
          <div
            key={idx}
            className={`w-2 h-2 rounded-full ${idx === selectedIdx ? 'bg-primaryColor' : 'bg-gray-300'}`}
          />
        ))}
      </div>
    </div>
  );
};

export default BatchCarousel;
