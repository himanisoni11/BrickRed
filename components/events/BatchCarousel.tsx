import React, { useRef, useState, useEffect } from 'react';
import { PiCow } from "react-icons/pi";
// Import will be available after installing the package
import { motion, PanInfo, useMotionValue, useTransform, AnimatePresence } from "framer-motion";

interface BatchCarouselProps {
  herds: { value: string; label: string; description?: string; totalAnimals?: number }[];
  selectedHerd: string;
  onSelectHerd: (herdId: string) => void;
  autoplay?: boolean;
  autoplayDelay?: number;
  pauseOnHover?: boolean;
}

const BatchCarousel: React.FC<BatchCarouselProps> = ({ 
  herds, 
  selectedHerd, 
  onSelectHerd,
  autoplay = false,
  autoplayDelay = 3000,
  pauseOnHover = true
}) => {
  const [animating, setAnimating] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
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

  // Enhanced navigation for animation with smooth looping
  const goTo = (idx: number) => {
    if (herds.length === 0 || animating) return;
    let newIdx = idx;
    
    // Handle looping
    if (idx < 0) {
      if (selectedIdx === 0) {
        // Special case: going backwards from first item
        newIdx = herds.length - 1;
      } else {
        newIdx = herds.length - 1;
      }
    } else if (idx >= herds.length) {
      if (selectedIdx === herds.length - 1) {
        // Special case: going forward from last item
        newIdx = 0;
        // We will reset immediately after animation
      } else {
        newIdx = 0;
      }
    }
    
    setAnimating(true);
    
    // Set the target herd without waiting for animation
    onSelectHerd(herds[newIdx].value);
    
    // Allow animation to complete before accepting new navigation
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setAnimating(false);
    }, 300);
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

  return (
    <div 
      ref={containerRef}
      className="flex flex-col items-center w-full"
      onMouseEnter={() => pauseOnHover && setIsHovered(true)}
      onMouseLeave={() => pauseOnHover && setIsHovered(false)}
    >
      <div
        className="carousel w-full max-w-2xl mx-auto flex justify-center items-center overflow-hidden"
        style={{ minHeight: 260, position: 'relative', height: 260 }}
      >
        <motion.div
          className="flex w-full h-full justify-center items-center relative"
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.1}
          onDragEnd={(_, info) => {
            const DRAG_BUFFER = 50;
            const VELOCITY_THRESHOLD = 500;
            
            // Enable looping behavior on drag
            if (info.offset.x < -DRAG_BUFFER || info.velocity.x < -VELOCITY_THRESHOLD) {
              goTo(selectedIdx + 1);
            } else if (info.offset.x > DRAG_BUFFER || info.velocity.x > VELOCITY_THRESHOLD) {
              goTo(selectedIdx - 1);
            }
          }}
          style={{ x }}
          animate={{ 
            x: 0 // Reset after drag
          }}
          transition={SPRING_OPTIONS}
          onAnimationComplete={() => {
            // Handle loop transition completion
            if (isResetting) {
              setIsResetting(false);
            }
          }}
        >
          {/* Create a wrapper div for proper perspective */}
          <div 
            className="relative" 
            style={{ 
              perspective: 1000,
              perspectiveOrigin: "center",
              width: '100%',
              height: '100%'
            }}
          >
            {/* Map all herds for rendering with proper z-indexing */}
            {herds.map((herd, idx) => {
              const isSelected = herd.value === selectedHerd;
              
              // Calculate position with looping in mind
              const distanceFromSelected = ((idx - selectedIdx) + herds.length) % herds.length;
              const offset = distanceFromSelected > herds.length / 2 
                ? distanceFromSelected - herds.length 
                : distanceFromSelected;
              
              // Only render items that are visible (within 2 positions)
              const isVisible = Math.abs(offset) <= 2 || Math.abs(offset - herds.length) <= 2;
              if (!isVisible) return null;
              
              // Calculate 3D rotation effect
              const rotateY = useTransform(
                x, 
                [-100, 0, 100], 
                [15 * Math.sign(offset), 0, -15 * Math.sign(offset)]
              );
              
              return (
                <motion.div
                  key={herd.value}
                  className="carousel-item flex flex-col items-center justify-center absolute"
                  animate={{
                    x: offset * ITEM_OFFSET,
                    scale: isSelected ? 1.1 : 0.9,
                    opacity: offset === 0 ? 1 : 0.8,
                    zIndex: String(isSelected ? 10 : 5 - Math.abs(offset))
                  }}
                  transition={isResetting ? { duration: 0 } : SPRING_OPTIONS}
                  style={{ 
                    width: ITEM_WIDTH,
                    left: '50%',
                    marginLeft: -ITEM_WIDTH/2,
                    cursor: isSelected ? 'default' : 'pointer',
                    rotateY
                  }}
                  whileHover={{ 
                    scale: isSelected ? 1.1 : 0.95 
                  }}
                  onClick={() => {
                    if (!isSelected && !animating) onSelectHerd(herd.value);
                  }}
                >
                  <div className={`rounded-xl border border-gray-200 ${isSelected ? 'bg-white shadow-lg' : 'bg-white'} 
                    flex flex-col items-center justify-center`} 
                    style={{ width: 200, height: 180 }}>
                    {isSelected && (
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
                  <div className="mt-2 text-center text-base font-semibold text-headerColor w-full truncate" 
                    title={herd.label}>{herd.label}</div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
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
