import React, { useRef, useState, useEffect } from 'react';
import { PiCow } from "react-icons/pi";
<<<<<<< HEAD
import { motion, useMotionValue } from "framer-motion";
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
=======
// Import will be available after installing the package
import { motion, PanInfo, useMotionValue, useTransform, AnimatePresence } from "framer-motion";
>>>>>>> deployment-farm

interface BatchCarouselProps {
  herds: { value: string; label: string; description?: string; totalAnimals?: number }[];
  selectedHerd: string;
  onSelectHerd: (herdId: string) => void;
  autoplay?: boolean;
  autoplayDelay?: number;
  pauseOnHover?: boolean;
<<<<<<< HEAD
  // Add props for multi-select functionality
  setBatchForm?: (v: any) => void;
  batchForm?: { animals: { animalId: string }[] };
  animals?: any[];
  // Add props to expose selected herds state
  onSelectedHerdsChange?: (selectedHerds: string[]) => void;
  selectedHerds?: string[]; // Add this prop
=======
>>>>>>> deployment-farm
}

const BatchCarousel: React.FC<BatchCarouselProps> = ({ 
  herds, 
  selectedHerd, 
  onSelectHerd,
  autoplay = false,
  autoplayDelay = 3000,
<<<<<<< HEAD
  pauseOnHover = true,
  // Multi-select props
  setBatchForm,
  batchForm,
  animals = [],
  onSelectedHerdsChange,
  selectedHerds: selectedHerdsProp,
=======
  pauseOnHover = true
>>>>>>> deployment-farm
}) => {
  const [animating, setAnimating] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [direction, setDirection] = useState(0); // -1 for left, 1 for right
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  
  // Track item constants
  const ITEM_WIDTH = 220;
  const ITEM_GAP = 20;
  const ITEM_OFFSET = ITEM_WIDTH + ITEM_GAP;
  
  // Transition configuration for smoother animations with proper typing
  const SPRING_OPTIONS: {
    type: "spring";
    stiffness: number;
    damping: number;
  } = { 
    type: "spring", 
    stiffness: 300, 
    damping: 30 
  };

  // If no selectedHerd but herds exist, default to first herd
  React.useEffect(() => {
    if ((!selectedHerd || herds.findIndex(h => h.value === selectedHerd) === -1) && herds.length > 0) {
      onSelectHerd(herds[0].value);
    }
    // Only run when herds or selectedHerd changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [herds, selectedHerd]);

  const selectedIdx = herds.findIndex(h => h.value === selectedHerd);

  // Enhanced navigation with special handling for icon animations
  const goTo = (idx: number) => {
    if (herds.length === 0 || animating) return;
    
<<<<<<< HEAD
    // Normalize idx for looping
    let newIdx = idx;
    if (newIdx < 0) newIdx = herds.length - 1;
    if (newIdx >= herds.length) newIdx = 0;
    
    // Determine direction based on which way we're going
    let dir;
    if (newIdx === herds.length - 1 && selectedIdx === 0) {
      dir = -1; // Going left from first to last
    } else if (newIdx === 0 && selectedIdx === herds.length - 1) {
      dir = 1; // Going right from last to first
    } else {
      dir = newIdx > selectedIdx ? 1 : -1;
    }
    
    setDirection(dir);
=======
    // Set direction based on index change
    const dir = idx > selectedIdx ? 1 : -1;
    setDirection(dir);
    
    let newIdx = idx;
    if (idx < 0) newIdx = herds.length - 1;
    if (idx >= herds.length) newIdx = 0;
    
>>>>>>> deployment-farm
    setAnimating(true);
    
    // Set the target herd without waiting for animation
    onSelectHerd(herds[newIdx].value);
    
    // Allow animation to complete before accepting new navigation
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setAnimating(false);
      setDirection(0); // Reset direction after animation
<<<<<<< HEAD
    }, 500); // Slightly longer to ensure animations complete
=======
    }, 400); // Slightly longer to allow icon animations to complete
>>>>>>> deployment-farm
  };

  // Autoplay effect
  useEffect(() => {
    if (autoplay && (!pauseOnHover || !isHovered)) {
      const timer = setInterval(() => {
        if (!animating && herds.length > 1) {
          goTo(selectedIdx + 1);
        }
      }, autoplayDelay);
      return () => clearInterval(timer);
    }
  }, [autoplay, autoplayDelay, isHovered, selectedIdx, herds.length, animating, pauseOnHover]);

  // Keep all herds for display, but prepare a simpler array for direct rendering
  const displayHerds = [...herds];

<<<<<<< HEAD
  // Use the prop as the source of truth for selected herds
  const selectedHerds = selectedHerdsProp || [];

  // Notify parent component when a tile is toggled
  const toggleHerdSelection = (herd: { value: string }) => {
    // Still handle navigation for carousel
    onSelectHerd(herd.value);

    // If herd is already selected, remove all its animals from batch and update selection
    if (selectedHerds.includes(herd.value)) {
      if (setBatchForm && batchForm && animals) {
        const herdAnimalIds = animals.filter(a => a.herdId === herd.value).map(a => a.id);
        setBatchForm({
          ...batchForm,
          animals: batchForm.animals.filter(a => !herdAnimalIds.includes(a.animalId)),
        });
      }
      if (onSelectedHerdsChange) {
        onSelectedHerdsChange(selectedHerds.filter(id => id !== herd.value));
      }
    } else {
      // Add all animals from this herd to batch and update selection
      if (setBatchForm && batchForm && animals) {
        const animalsToAdd = animals
          .filter(a => a.herdId === herd.value)
          .map(a => ({ animalId: a.id }));
        const existingIds = new Set(batchForm.animals.map(a => a.animalId));
        const newAnimals = animalsToAdd.filter(a => !existingIds.has(a.animalId));
        setBatchForm({
          ...batchForm,
          animals: [...batchForm.animals, ...newAnimals],
        });
      }
      if (onSelectedHerdsChange) {
        onSelectedHerdsChange([...selectedHerds, herd.value]);
      }
    }
  };

=======
>>>>>>> deployment-farm
  return (
    <div 
      ref={containerRef}
      className="flex flex-col items-center w-full"
      onMouseEnter={() => pauseOnHover && setIsHovered(true)}
      onMouseLeave={() => pauseOnHover && setIsHovered(false)}
    >
<<<<<<< HEAD
      {/* Create a wrapper div for proper perspective */}
      <div 
        className="relative overflow-hidden" 
        style={{ 
          position: 'relative',
          width: '100%',
          height: 280,
          paddingTop: 20,
          maskImage: 'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)'
        }}
      >
        {herds.map((herd, idx) => {
          const isSelected = herd.value === selectedHerd;
          const isMultiSelected = selectedHerds.includes(herd.value);
          const isMainTile = idx === selectedIdx; // Determine if this is the main (center) tile
          
          // Calculate position relative to selected item
          let offset = idx - selectedIdx;
          
          // Support for visual looping - adjust offset for better visual flow
          if (offset > herds.length / 2) offset -= herds.length;
          if (offset < -herds.length / 2) offset += herds.length;
          
          // Increase visibility range to show more cards during transition
          const isVisible = Math.abs(offset) <= 3;
          if (!isVisible) return null;
          
          return (
            <motion.div
              key={herd.value}
              className="carousel-item flex flex-col items-center justify-center absolute"
              custom={direction}
              initial={false}
              animate={{
                x: offset * ITEM_OFFSET,
                scale: isSelected ? 1.1 : 0.9,
                opacity: offset === 0 ? 1 : 0.8,
                zIndex: String(isSelected ? 10 : 5 - Math.abs(offset)),
                filter: isSelected ? 'none' : 'brightness(0.95)'
              }}
              transition={{
                ...SPRING_OPTIONS,
                damping: Math.abs(offset) > 1 ? 35 : 30
              }}
              style={{ 
                width: ITEM_WIDTH,
                left: '50%',
                marginLeft: -ITEM_WIDTH/2,
                cursor: isSelected ? 'pointer' : 'default',
                marginTop: 20,
                willChange: 'transform',
                backfaceVisibility: 'hidden'
              }}
              whileHover={{ 
                scale: isSelected ? 1.12 : 0.9
              }}
              onClick={() => {
                if (isSelected && !animating) {
                  toggleHerdSelection(herd);
                }
              }}
            >
              <div className={`rounded-xl border ${isMultiSelected ? 'border-primaryColor border-2' : 'border-gray-200'} 
                ${isSelected ? 'bg-white shadow-lg' : 'bg-white'} 
                flex flex-col items-center justify-center relative`} 
                style={{ 
                  width: 200, 
                  height: 180,
                  paddingTop: 20,
                  paddingBottom: 10,
                  transition: 'all 0.2s ease'
                }}>
                {/* Add selection indicator */}
                {isMultiSelected && (
                  <div className="absolute top-2 right-2 bg-primaryColor rounded-full w-5 h-5 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
                {/* Cow icon (no longer a button, just visual) */}
                <div
                  className={`relative h-12 w-12 flex items-center justify-center rounded-full transition-all duration-150
                    ${isMultiSelected ? 'bg-primaryColor/20 ring-2 ring-primaryColor' : 'bg-gray-100'}
                    ${isSelected ? 'hover:bg-primaryColor/30 active:bg-primaryColor/40' : ''}
                  `}
                  style={{
                    outline: 'none',
                    border: 'none',
                    boxShadow: isMultiSelected ? '0 0 0 2px var(--primaryColor, #17355D)' : undefined,
                  }}
                >
                  <PiCow
                    size={48}
                    className={`mx-auto mb-1 transition-all duration-150
                      ${isMultiSelected ? 'text-primaryColor' : 'text-gray-400'}
                      ${isSelected ? '' : 'opacity-60'}
                    `}
                  />
                </div>
                {/* Summary info */}
                <div className="mt-2 text-xs text-gray-700 w-full px-2 text-center">
                  <div>Total: <span className="font-semibold">{herd.totalAnimals ?? 0}</span> animals</div>
                  {herd.description && (
                    <div className="truncate" title={herd.description}>{herd.description}</div>
                  )}
                </div>
              </div>
              <div className="mt-2 text-center text-base font-semibold text-headerColor w-full truncate" 
                title={herd.label}>{herd.label}</div>
            </motion.div>
          );
        })}
=======
      <div
        className="carousel w-full max-w-2xl mx-auto flex justify-center items-center overflow-hidden"
        style={{ 
          minHeight: 280, // Increased height to provide more space
          position: 'relative', 
          height: 280,   // Increased height to provide more space
          paddingTop: 20 // Added padding at the top to move content down
        }}
      >
        <motion.div
          className="flex w-full h-full justify-center items-center relative"
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.1}
          onDragEnd={(_, info) => {
            const DRAG_BUFFER = 50;
            const VELOCITY_THRESHOLD = 500;
            
            if (info.offset.x < -DRAG_BUFFER || info.velocity.x < -VELOCITY_THRESHOLD) {
              // Set direction when dragging left (next slide)
              setDirection(1);
              goTo(selectedIdx + 1);
            } else if (info.offset.x > DRAG_BUFFER || info.velocity.x > VELOCITY_THRESHOLD) {
              // Set direction when dragging right (previous slide)
              setDirection(-1);
              goTo(selectedIdx - 1);
            }
          }}
          style={{ x }}
          animate={{ 
            x: 0 // Reset after drag
          }}
          transition={SPRING_OPTIONS}
        >
          {/* Create a wrapper div for proper perspective */}
          <div 
            className="relative" 
            style={{ 
              perspective: 1000,
              perspectiveOrigin: "center",
              width: '100%',
              height: '100%',
              paddingTop: 20 // Added padding to push content down
            }}
          >
            {/* Map all herds for rendering with proper z-indexing */}
            {herds.map((herd, idx) => {
              const isSelected = herd.value === selectedHerd;
              
              // Calculate position relative to selected item
              let offset = idx - selectedIdx;
              
              // Support for visual looping - adjust offset for better visual flow
              if (offset > herds.length / 2) offset -= herds.length;
              if (offset < -herds.length / 2) offset += herds.length;
              
              // Determine if this item should be visible
              const isVisible = Math.abs(offset) <= 2;
              if (!isVisible) return null;
              
              // Create variants for animation based on direction
              const variants = {
                enter: (custom: number) => ({
                  x: custom > 0 ? ITEM_OFFSET : -ITEM_OFFSET,
                  opacity: 0,
                  scale: 0.8,
                }),
                center: {
                  x: 0,
                  opacity: 1,
                  scale: 1,
                },
                exit: (custom: number) => ({
                  x: custom < 0 ? ITEM_OFFSET : -ITEM_OFFSET,
                  opacity: 0,
                  scale: 0.8,
                }),
              };
              
              return (
                <motion.div
                  key={herd.value}
                  className="carousel-item flex flex-col items-center justify-center absolute"
                  custom={direction}
                  initial={false}
                  animate={{
                    x: offset * ITEM_OFFSET,
                    scale: isSelected ? 1.1 : 0.9,
                    opacity: offset === 0 ? 1 : 0.8,
                    zIndex: String(isSelected ? 10 : 5 - Math.abs(offset))
                  }}
                  transition={SPRING_OPTIONS}
                  style={{ 
                    width: ITEM_WIDTH,
                    left: '50%',
                    marginLeft: -ITEM_WIDTH/2,
                    cursor: isSelected ? 'default' : 'pointer',
                    marginTop: 20, // Added margin to move items down
                  }}
                  whileHover={{ 
                    scale: isSelected ? 1.1 : 0.95 
                  }}
                  onClick={() => {
                    if (!isSelected && !animating) {
                      // Set direction based on which way we're going
                      setDirection(idx > selectedIdx ? 1 : -1);
                      onSelectHerd(herd.value);
                    }
                  }}
                >
                  <div className={`rounded-xl border border-gray-200 ${isSelected ? 'bg-white shadow-lg' : 'bg-white'} 
                    flex flex-col items-center justify-center`} 
                    style={{ 
                      width: 200, 
                      height: 180,
                      paddingTop: 20, // Added padding inside the card
                      paddingBottom: 10 // Balance the padding
                    }}>
                    {/* Icon with fade animation */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ 
                        opacity: isSelected ? 1 : 0,
                        scale: isSelected ? 1 : 0.5,
                        y: isSelected ? 0 : 10
                      }}
                      exit={{ opacity: 0, scale: 0.5, y: 10 }}
                      transition={{ 
                        duration: 0.3,
                        delay: isSelected ? 0.1 : 0 
                      }}
                      className="relative h-12 flex items-center justify-center"
                    >
                      {isSelected && (
                        <PiCow size={48} className="mx-auto mb-1 text-primaryColor absolute" />
                      )}
                    </motion.div>
                    
                    {/* Summary info */}
                    <div className="mt-2 text-xs text-gray-700 w-full px-2 text-center">
                      <div>Total: <span className="font-semibold">{herd.totalAnimals ?? 0}</span> animals</div>
                      {herd.description && (
                        <div className="truncate" title={herd.description}>{herd.description}</div>
                      )}
                    </div>
                  </div>
                  <div className="mt-2 text-center text-base font-semibold text-headerColor w-full truncate" 
                    title={herd.label}>{herd.label}</div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
>>>>>>> deployment-farm
      </div>
      
      {/* Navigation buttons - only show if more than 1 herd */}
      {herds.length > 1 && (
        <div className="flex gap-2 mt-4">
          <motion.button
            className="btn btn-xs btn-circle"
            onClick={() => goTo(selectedIdx - 1)}
            disabled={animating}
            whileTap={{ scale: 0.9 }}
          >
            ❮
          </motion.button>
          <motion.button
            className="btn btn-xs btn-circle"
            onClick={() => goTo(selectedIdx + 1)}
            disabled={animating}
            whileTap={{ scale: 0.9 }}
          >
            ❯
          </motion.button>
        </div>
      )}
      
      {/* Dots indicator - only show if more than 1 herd */}
      {herds.length > 1 && (
        <div className="flex justify-center gap-1 mt-2">
          {herds.map((_, idx) => (
            <motion.div
              key={idx}
              className={`w-2 h-2 rounded-full cursor-pointer transition-colors ${
                idx === selectedIdx ? 'bg-primaryColor' : 'bg-gray-300'
              }`}
              animate={{
                scale: idx === selectedIdx ? 1.2 : 1,
              }}
              onClick={() => !animating && goTo(idx)}
              transition={{ duration: 0.15 }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default BatchCarousel;
