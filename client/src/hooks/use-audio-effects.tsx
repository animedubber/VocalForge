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
  bypassAll: boolean,
  connectEffectChain?: (effectChain: AudioNode) => void
) {
  const [latency, setLatency] = useState(0);
  const [inputLevel, setInputLevel] = useState(0);
  const [outputLevel, setOutputLevel] = useState(0);
  const nodesRef = useRef<EffectNodes>({});
  const animationRef = useRef<number>();
  const effectChainRef = useRef<AudioNode | null>(null);

  const createEffectChain = useCallback(() => {
    if (!audioContext) return null;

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
    const inputGain = audioContext.createGain();
    const analyserNode = audioContext.createAnalyser();
    const outputGain = audioContext.createGain();
    
    analyserNode.fftSize = 2048;
    analyserNode.smoothingTimeConstant = 0.8;
    
    // Apply master volume
    outputGain.gain.value = (masterVolume / 100) * 0.8;
    inputGain.gain.value = 1.0;

    nodesRef.current = { gainNode: outputGain, analyserNode };

    let effectChain: AudioNode = inputGain;
    let nextNode: AudioNode = outputGain;

    // Create effect-specific nodes and chain them
    if (!bypassAll && selectedEffect !== 'none') {
      switch (selectedEffect) {
        case 'pitch':
          // Simple pitch shift using delay
          const pitchDelay = audioContext.createDelay(0.1);
          const pitchGain = audioContext.createGain();
          pitchDelay.delayTime.value = 0.005 + (effectParams.intensity / 2000);
          pitchGain.gain.value = 0.7;
          
          inputGain.connect(pitchDelay);
          pitchDelay.connect(pitchGain);
          nextNode = pitchGain;
          nodesRef.current.delayNode = pitchDelay;
          break;

        case 'reverb':
          // Create convolver for reverb
          const convolver = audioContext.createConvolver();
          const reverbGain = audioContext.createGain();
          const dryGain = audioContext.createGain();
          const wetGain = audioContext.createGain();
          
          // Create impulse response for reverb
          const impulseLength = audioContext.sampleRate * (effectParams.rate / 20 + 0.5);
          const impulse = audioContext.createBuffer(2, impulseLength, audioContext.sampleRate);
          
          for (let channel = 0; channel < 2; channel++) {
            const channelData = impulse.getChannelData(channel);
            for (let i = 0; i < impulseLength; i++) {
              const decay = Math.pow(1 - i / impulseLength, 2);
              channelData[i] = (Math.random() * 2 - 1) * decay * (effectParams.intensity / 200);
            }
          }
          
          convolver.buffer = impulse;
          
          // Mix dry and wet signals
          const wetAmount = effectParams.mix / 100;
          const dryAmount = 1 - wetAmount;
          
          dryGain.gain.value = dryAmount;
          wetGain.gain.value = wetAmount;
          
          // Connect the reverb chain
          inputGain.connect(dryGain);
          inputGain.connect(convolver);
          convolver.connect(wetGain);
          
          dryGain.connect(reverbGain);
          wetGain.connect(reverbGain);
          
          nextNode = reverbGain;
          nodesRef.current.convolverNode = convolver;
          break;

        case 'robot':
          // Robot effect using ring modulation
          const oscillator = audioContext.createOscillator();
          const robotGain = audioContext.createGain();
          const modGain = audioContext.createGain();
          
          oscillator.frequency.value = 20 + (effectParams.rate * 3);
          oscillator.type = 'square';
          robotGain.gain.value = effectParams.intensity / 200;
          modGain.gain.value = 0.5;
          
          // Connect oscillator to gain control
          oscillator.connect(robotGain);
          robotGain.connect(modGain.gain);
          
          inputGain.connect(modGain);
          oscillator.start();
          
          nextNode = modGain;
          break;

        case 'speed':
          // Speed change using pitch shift (simplified)
          const speedDelay = audioContext.createDelay(0.1);
          const speedGain = audioContext.createGain();
          const speedRate = 0.5 + (effectParams.rate / 100);
          
          speedDelay.delayTime.value = 0.01 / speedRate;
          speedGain.gain.value = 0.8;
          
          inputGain.connect(speedDelay);
          speedDelay.connect(speedGain);
          nextNode = speedGain;
          break;

        case 'filter':
          const filter = audioContext.createBiquadFilter();
          filter.type = effectParams.intensity > 50 ? 'highpass' : 'lowpass';
          filter.frequency.value = 100 + (effectParams.rate * 100);
          filter.Q.value = Math.max(0.1, effectParams.intensity / 20);
          
          inputGain.connect(filter);
          nextNode = filter;
          nodesRef.current.filterNode = filter;
          break;

        case 'voice-model':
          // For voice models, we'll apply a simple filter as a placeholder
          // In a real implementation, this would connect to ML model processing
          const voiceFilter = audioContext.createBiquadFilter();
          const voiceGain = audioContext.createGain();
          
          voiceFilter.type = 'bandpass';
          voiceFilter.frequency.value = 800 + (effectParams.rate * 20);
          voiceFilter.Q.value = 2;
          voiceGain.gain.value = 1.2;
          
          inputGain.connect(voiceFilter);
          voiceFilter.connect(voiceGain);
          nextNode = voiceGain;
          break;
      }
    } else {
      // No effect, direct connection
      nextNode = outputGain;
    }

    // Connect the analyser and final output
    if (nextNode !== outputGain) {
      nextNode.connect(analyserNode);
      analyserNode.connect(outputGain);
    } else {
      inputGain.connect(analyserNode);
      analyserNode.connect(outputGain);
    }

    // Set latency based on effect
    const baseLatency = audioContext.baseLatency * 1000 || 10;
    const effectLatency = selectedEffect !== 'none' ? 15 : 0;
    setLatency(Math.round(baseLatency + effectLatency));

    effectChainRef.current = inputGain;
    return inputGain;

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
    const effectChain = createEffectChain();
    if (effectChain && connectEffectChain) {
      connectEffectChain(effectChain);
    }
    if (nodesRef.current.analyserNode) {
      updateLevels();
    }
  }, [createEffectChain, updateLevels, connectEffectChain]);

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
