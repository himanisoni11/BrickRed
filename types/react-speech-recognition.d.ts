declare module 'react-speech-recognition' {
  interface SpeechRecognitionOptions {
    transcribing?: boolean;
    clearTranscriptOnListen?: boolean;
    continuous?: boolean;
    interimResults?: boolean;
    language?: string;
  }

  interface SpeechRecognitionListenOptions {
    continuous?: boolean;
    interimResults?: boolean;
    language?: string;
  }

  interface SpeechRecognition {
    startListening: (options?: SpeechRecognitionListenOptions) => Promise<void>;
    stopListening: () => void;
    abortListening: () => void;
    browserSupportsSpeechRecognition: boolean;
    getRecognition: () => any;
  }

  interface UseSpeechRecognitionResponse {
    transcript: string;
    interimTranscript: string;
    finalTranscript: string;
    listening: boolean;
    resetTranscript: () => void;
    browserSupportsSpeechRecognition: boolean;
    isMicrophoneAvailable: boolean;
  }

  function useSpeechRecognition(options?: SpeechRecognitionOptions): UseSpeechRecognitionResponse;

  const SpeechRecognition: SpeechRecognition;
  
  export { useSpeechRecognition };
  export default SpeechRecognition;
}
