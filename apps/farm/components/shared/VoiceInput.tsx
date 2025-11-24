import React, { useState, useEffect, useCallback } from 'react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  fieldValue: string;
  className?: string;
  disabled?: boolean;
  onMicButtonClick?: () => void;
  isVisible?: boolean;
}

const VoiceInput: React.FC<VoiceInputProps> = ({
  onTranscript,
  fieldValue,
  className = '',
  disabled = false,
  onMicButtonClick,
  isVisible = true
}) => {
  const [isClient, setIsClient] = useState(false);
  const [originalText, setOriginalText] = useState('');
  
  // Set isClient to true after component mounts
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  // Always call the hook at the top level - follow React hook rules
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
    isMicrophoneAvailable
  } = useSpeechRecognition();
  
  // Check if speech recognition is available
  const speechRecognitionSupported = isClient && 
    (typeof window !== 'undefined') && 
    ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window);
  
  const isSpeechAvailable = speechRecognitionSupported && browserSupportsSpeechRecognition;
  
  // Save the original field value when starting to listen
  const startListening = useCallback(async () => {
    if (!isClient || !isSpeechAvailable) return;
    
    try {
      // Store the original field value to append to
      setOriginalText(fieldValue || '');
      resetTranscript();
      await SpeechRecognition.startListening({ 
        continuous: true,
        interimResults: true
      });
    } catch (error) {
      console.error("Speech recognition error:", error);
    }
  }, [fieldValue, isSpeechAvailable, isClient, resetTranscript]);
  
  // Handle stopping the speech recognition
  const stopListening = useCallback(() => {
    if (listening) {
      SpeechRecognition.stopListening();
    }
  }, [listening]);
  
  // Toggle listening state
  const toggleListening = useCallback((e: React.MouseEvent) => {
    // Prevent default behavior and stop propagation to avoid blur events
    e.preventDefault();
    e.stopPropagation();
    
    // Notify parent component that mic button was clicked
    if (onMicButtonClick) {
      onMicButtonClick();
    }
    
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  }, [listening, startListening, stopListening, onMicButtonClick]);
  
  // Update the text field with real-time transcript
  useEffect(() => {
    if (!isClient || !isSpeechAvailable) return;
    
    // Only update when we have a transcript and are listening
    if (listening && transcript) {
      const combinedText = originalText 
        ? `${originalText} ${transcript}`.trim()
        : transcript;
      
      onTranscript(combinedText);
    }
  }, [transcript, originalText, listening, onTranscript, isClient, isSpeechAvailable]);
  
  // Return null if we're not on client-side, browser doesn't support speech recognition, or not visible
  if (!isClient || !isSpeechAvailable || !isVisible) {
    return null;
  }
  
  return (
    <button
      type="button"
      onClick={toggleListening}
      disabled={disabled || !isMicrophoneAvailable}
      className={`absolute right-2 top-1/2 transform -translate-y-1/2 p-1 rounded-full
        ${listening 
          ? 'bg-red-500 text-white animate-pulse' 
          : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
        } ${className}`}
      title={listening ? "Stop listening" : "Start voice input"}
      onMouseDown={(e) => e.preventDefault()} // Prevent focus loss
    >
      {/* Microphone icon */}
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="20" 
        height="20" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      >
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
        <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
        <line x1="12" y1="19" x2="12" y2="23"></line>
        <line x1="8" y1="23" x2="16" y2="23"></line>
      </svg>
    </button>
  );
};

export default VoiceInput;
