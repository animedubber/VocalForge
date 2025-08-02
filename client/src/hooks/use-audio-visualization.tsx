import { useEffect, useRef, useState, useCallback } from 'react';

export function useAudioVisualization(
  audioContext: AudioContext | null,
  inputLevel: number,
  outputLevel: number
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [inputBars, setInputBars] = useState<number[]>(Array(7).fill(4));
  const [outputBars, setOutputBars] = useState<number[]>(Array(7).fill(4));
  const animationRef = useRef<number>();
  const waveformData = useRef<number[]>(Array(150).fill(0));

  const drawWaveform = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#3498DB';
    ctx.lineWidth = 2;
    ctx.beginPath();

    const time = Date.now() * 0.01;
    
    // Simulate waveform based on input level
    const amplitude = Math.max(0, (inputLevel + 60) / 60) * 30;
    
    for (let x = 0; x < canvas.width; x += 2) {
      const frequency = 0.1;
      const noise = (Math.random() - 0.5) * amplitude * 0.3;
      const wave = Math.sin((x + time) * frequency) * amplitude;
      const y = canvas.height / 2 + wave + noise;
      
      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    
    ctx.stroke();
    animationRef.current = requestAnimationFrame(drawWaveform);
  }, [inputLevel]);

  const updateBars = useCallback(() => {
    // Update input bars
    const inputBarHeights = Array(7).fill(0).map((_, index) => {
      const baseHeight = Math.max(4, (inputLevel + 60) / 3);
      const variation = Math.random() * 8 - 4;
      const indexMultiplier = 1 + (Math.sin(Date.now() * 0.01 + index) * 0.3);
      return Math.max(4, Math.min(24, baseHeight * indexMultiplier + variation));
    });

    // Update output bars
    const outputBarHeights = Array(7).fill(0).map((_, index) => {
      const baseHeight = Math.max(4, (outputLevel + 60) / 3);
      const variation = Math.random() * 6 - 3;
      const indexMultiplier = 1 + (Math.sin(Date.now() * 0.01 + index + 1) * 0.3);
      return Math.max(4, Math.min(24, baseHeight * indexMultiplier + variation));
    });

    setInputBars(inputBarHeights);
    setOutputBars(outputBarHeights);
  }, [inputLevel, outputLevel]);

  useEffect(() => {
    if (audioContext) {
      drawWaveform();
      const interval = setInterval(updateBars, 100);
      
      return () => {
        clearInterval(interval);
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
      };
    }
  }, [audioContext, drawWaveform, updateBars]);

  return {
    canvasRef,
    inputBars,
    outputBars
  };
}
