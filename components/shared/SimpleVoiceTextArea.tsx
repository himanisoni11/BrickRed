import React, { useState, useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';

const VoiceInput = dynamic(
  () => import('./VoiceInput'),
  { ssr: false }
);

interface SimpleVoiceTextAreaProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  rows?: number;
  label?: string;
  required?: boolean;
  id?: string;
}

const SimpleVoiceTextArea: React.FC<SimpleVoiceTextAreaProps> = ({
  value,
  onChange,
  placeholder,
  className = '',
  rows = 4,
  label,
  required = false,
  id,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isMicClicked, setIsMicClicked] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const handleTranscript = (text: string) => {
    onChange(text);
  };
  
  const handleMicButtonClick = () => {
    setIsMicClicked(true);
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
      setIsMicClicked(false);
    }, 100);
  };

  return (
    <div className="relative">
      {label && (
        <label htmlFor={id} className="text-sm font-medium mb-1 block text-headerColor">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      <div className="relative">
        <textarea
          ref={textareaRef}
          id={id}
          rows={rows}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full p-2 min-h-[80px] border rounded-md pr-10 ${className}`}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            if (!isMicClicked) {
              setTimeout(() => setIsFocused(false), 200);
            }
          }}
        />
        
        {isClient && (isFocused || value) && (
          <VoiceInput
            onTranscript={handleTranscript}
            fieldValue={value}
            className="top-4 transform-none"
            onMicButtonClick={handleMicButtonClick}
            isVisible={true}
          />
        )}
      </div>
    </div>
  );
};

export default SimpleVoiceTextArea;
