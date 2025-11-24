import React, { useState, useEffect, useRef } from 'react';
import { Field, useField } from 'formik';
import dynamic from 'next/dynamic';

// Dynamically import VoiceInput with no SSR to prevent window errors
const VoiceInput = dynamic(
  () => import('./VoiceInput'),
  { ssr: false }
);

interface VoiceTextAreaProps {
  name?: string;
  placeholder?: string;
  className?: string;
  rows?: number;
  label?: string;
  required?: boolean;
  value?: string;
  onChange?: (value: string) => void;
}

const VoiceTextArea: React.FC<VoiceTextAreaProps> = ({
  name,
  placeholder,
  className = '',
  rows = 4,
  label,
  required = false,
  value: directValue,
  onChange: directOnChange,
}) => {
  // Determine if we're using direct value/onChange or Formik
  const isFormikMode = name !== undefined;
  
  // Only use Formik if name is provided
  const [field, meta, helpers] = isFormikMode ? useField(name) : [null, null, null];
  
  const [isFocused, setIsFocused] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isMicClicked, setIsMicClicked] = useState(false);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  // Get the current value depending on the mode
  const currentValue = isFormikMode ? field?.value : directValue || '';
  
  // Set isClient to true once component mounts
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  // Handle transcript updates directly
  const handleTranscript = (text: string) => {
    if (isFormikMode && field) {
      if (text !== field.value) {
        helpers?.setValue(text);
      }
    } else if (directOnChange) {
      directOnChange(text);
    }
  };
  
  // Focus the textarea when mic button is clicked
  const handleMicButtonClick = () => {
    setIsMicClicked(true);
    // Re-focus the textarea after a short delay
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
      setIsMicClicked(false);
    }, 100);
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (isFormikMode && field) {
      field.onChange(e);
    } else if (directOnChange) {
      directOnChange(e.target.value);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
    if (!isMicClicked) {
      setTimeout(() => {
        if (isFormikMode && field) {
          field.onBlur(field?.name);
        }
        setIsFocused(false);
      }, 200);
    }
  };

  return (
    <div className="relative">
      {label && (
        <label htmlFor={name || 'textarea'} className="text-sm font-medium mb-1 block text-headerColor">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      <div className="relative">
        {isFormikMode ? (
          <Field
            as="textarea"
            id={name}
            rows={rows}
            placeholder={placeholder}
            innerRef={textareaRef}
            className={`w-full p-2 min-h-[80px] border border-borderColor rounded-md bg-backgroundColor dark:bg-surfaceColor text-textColor dark:text-textColor focus:outline-none focus:ring-2 focus:ring-opacity-50 pr-10 ${className}`}
            {...field}
            onFocus={() => setIsFocused(true)}
            onBlur={handleBlur}
          />
        ) : (
          <textarea
            id={name || 'textarea'}
            rows={rows}
            placeholder={placeholder}
            ref={textareaRef}
            className={`w-full p-2 min-h-[80px] border border-borderColor rounded-md bg-backgroundColor dark:bg-surfaceColor text-textColor dark:text-textColor focus:outline-none focus:ring-2 focus:ring-opacity-50 pr-10 ${className}`}
            value={currentValue}
            onChange={handleChange}
            onFocus={() => setIsFocused(true)}
            onBlur={handleBlur}
          />
        )}
        
        {/* Always show voice input when client-side */}
        {isClient && (
          <VoiceInput
            onTranscript={handleTranscript}
            fieldValue={currentValue}
            className="top-4 transform-none"
            onMicButtonClick={handleMicButtonClick}
            isVisible={isFocused || !!currentValue}
          />
        )}
      </div>
      
      {isFormikMode && meta?.touched && meta?.error ? (
        <div className="text-red-500 text-xs mt-1">{meta.error}</div>
      ) : null}
    </div>
  );
};

export default VoiceTextArea;
