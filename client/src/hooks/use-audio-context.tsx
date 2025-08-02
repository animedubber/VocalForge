import { useState, useCallback, useRef } from 'react';

export function useAudioContext() {
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const effectChainRef = useRef<AudioNode | null>(null);

  const startProcessing = useCallback(async (deviceId?: string) => {
    try {
      // Create AudioContext
      const context = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Get user media
      const constraints: MediaStreamConstraints = {
        audio: {
          deviceId: deviceId ? { exact: deviceId } : undefined,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          sampleRate: 48000
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      // Create audio source
      const source = context.createMediaStreamSource(stream);
      sourceRef.current = source;

      setAudioContext(context);
      setIsProcessing(true);
    } catch (error) {
      console.error('Failed to start audio processing:', error);
      throw error;
    }
  }, []);

  const stopProcessing = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }

    if (audioContext) {
      audioContext.close();
      setAudioContext(null);
    }

    setIsProcessing(false);
  }, [audioContext]);

  const connectEffectChain = useCallback((effectChain: AudioNode) => {
    if (sourceRef.current && audioContext) {
      // Disconnect existing connections
      try {
        sourceRef.current.disconnect();
        if (effectChainRef.current) {
          effectChainRef.current.disconnect();
        }
      } catch (e) {
        // Nodes already disconnected
      }

      // Connect source -> effect chain -> destination
      sourceRef.current.connect(effectChain);
      effectChain.connect(audioContext.destination);
      effectChainRef.current = effectChain;
    }
  }, [audioContext]);

  return {
    audioContext,
    isProcessing,
    startProcessing,
    stopProcessing,
    connectEffectChain
  };
}
