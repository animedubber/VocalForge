// This schema file is kept minimal as the voice effects application 
// doesn't require complex data models or database storage.
// All audio processing happens in real-time on the client side.

export interface AudioSettings {
  sampleRate: number;
  bufferSize: number;
  deviceId: string;
}

export interface VoiceModel {
  id: string;
  name: string;
  url: string;
  isActive: boolean;
  dateAdded: Date;
}

export interface EffectSettings {
  type: 'none' | 'pitch' | 'reverb' | 'robot' | 'speed' | 'filter' | 'voice-model';
  parameters: {
    intensity: number;
    rate: number;
    mix: number;
    frequency?: number;
    depth?: number;
  };
  voiceModel?: VoiceModel;
}

export interface SessionState {
  isProcessing: boolean;
  masterVolume: number;
  bypassAll: boolean;
  isMonitoring: boolean;
  selectedEffect: EffectSettings;
  audioSettings: AudioSettings;
}
