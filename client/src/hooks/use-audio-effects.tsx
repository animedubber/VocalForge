import { useEffect, useState, useCallback, useRef } from 'react';

type EffectType = 'none' | 'pitch' | 'reverb' | 'robot' | 'speed' | 'filter' | 'voice-model';

interface EffectParams {
  intensity: number;
  rate: number;
  mix: number;
  frequency?: number;
  depth?: number;
}

interface EffectNodes {
  gainNode?: GainNode;
  filterNode?: BiquadFilterNode;
  delayNode?: DelayNode;
  convolverNode?: ConvolverNode;
  analyserNode?: AnalyserNode;
}

export function useAudioEffects(
  audioContext: AudioContext | null,
  selectedEffect: EffectType,
  effectParams: EffectParams,
  masterVolume: number,
  bypassAll: boolean
) {
  const [latency, setLatency] = useState(0);
  const [inputLevel, setInputLevel] = useState(0);
  const [outputLevel, setOutputLevel] = useState(0);
  const nodesRef = useRef<EffectNodes>({});
  const animationRef = useRef<number>();

  const createEffectChain = useCallback(() => {
    if (!audioContext) return;

    // Clear existing nodes
    Object.values(nodesRef.current).forEach(node => {
      if (node) {
        try {
          node.disconnect();
        } catch (e) {
          // Node already disconnected
        }
      }
    });

    // Create basic nodes
    const gainNode = audioContext.createGain();
    const analyserNode = audioContext.createAnalyser();
    analyserNode.fftSize = 2048;
    analyserNode.smoothingTimeConstant = 0.8;

    nodesRef.current = { gainNode, analyserNode };

    // Apply master volume
    gainNode.gain.value = (masterVolume / 100) * 0.8;

    // Create effect-specific nodes
    if (!bypassAll && selectedEffect !== 'none') {
      switch (selectedEffect) {
        case 'pitch':
          // Simple pitch shift using delay and feedback (basic implementation)
          const pitchDelay = audioContext.createDelay(0.1);
          pitchDelay.delayTime.value = 0.01 + (effectParams.intensity / 1000);
          nodesRef.current.delayNode = pitchDelay;
          break;

        case 'reverb':
          // Create convolver for reverb
          const convolver = audioContext.createConvolver();
          // Create impulse response for reverb
          const impulseLength = audioContext.sampleRate * (effectParams.rate / 10);
          const impulse = audioContext.createBuffer(2, impulseLength, audioContext.sampleRate);
          
          for (let channel = 0; channel < 2; channel++) {
            const channelData = impulse.getChannelData(channel);
            for (let i = 0; i < impulseLength; i++) {
              const decay = Math.pow(1 - i / impulseLength, 2);
              channelData[i] = (Math.random() * 2 - 1) * decay * (effectParams.intensity / 100);
            }
          }
          
          convolver.buffer = impulse;
          nodesRef.current.convolverNode = convolver;
          break;

        case 'robot':
          // Robot effect using ring modulation (simplified)
          const oscillator = audioContext.createOscillator();
          const robotGain = audioContext.createGain();
          oscillator.frequency.value = effectParams.rate * 2;
          oscillator.type = 'sawtooth';
          robotGain.gain.value = effectParams.intensity / 100;
          oscillator.start();
          break;

        case 'filter':
          const filter = audioContext.createBiquadFilter();
          filter.type = effectParams.intensity > 50 ? 'highpass' : 'lowpass';
          filter.frequency.value = 200 + (effectParams.rate * 80);
          filter.Q.value = effectParams.intensity / 10;
          nodesRef.current.filterNode = filter;
          break;
      }
    }

    // Set latency based on effect
    const baseLatency = audioContext.baseLatency * 1000 || 10;
    const effectLatency = selectedEffect !== 'none' ? 15 : 0;
    setLatency(Math.round(baseLatency + effectLatency));

  }, [audioContext, selectedEffect, effectParams, masterVolume, bypassAll]);

  const updateLevels = useCallback(() => {
    if (!nodesRef.current.analyserNode) return;

    const analyser = nodesRef.current.analyserNode;
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(dataArray);

    // Calculate RMS level
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i] * dataArray[i];
    }
    const rms = Math.sqrt(sum / dataArray.length);
    const dbLevel = 20 * Math.log10(rms / 255);

    setInputLevel(Math.max(-60, dbLevel));
    setOutputLevel(Math.max(-60, dbLevel - 3)); // Simulate processing loss

    animationRef.current = requestAnimationFrame(updateLevels);
  }, []);

  const applyEffect = useCallback(() => {
    createEffectChain();
    if (nodesRef.current.analyserNode) {
      updateLevels();
    }
  }, [createEffectChain, updateLevels]);

  useEffect(() => {
    if (audioContext) {
      applyEffect();
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [audioContext, applyEffect]);

  return {
    applyEffect,
    latency,
    inputLevel,
    outputLevel
  };
}
