import { type EffectSettings, type SessionState, type VoiceModel } from "@shared/schema";

// Storage interface for VoiceFX Studio
// Currently storing session states, effect presets, and voice models in memory

export interface IStorage {
  saveSessionState(sessionId: string, state: SessionState): Promise<void>;
  getSessionState(sessionId: string): Promise<SessionState | undefined>;
  saveEffectPreset(name: string, settings: EffectSettings): Promise<void>;
  getEffectPreset(name: string): Promise<EffectSettings | undefined>;
  listEffectPresets(): Promise<string[]>;
  saveVoiceModel(voiceModel: VoiceModel): Promise<void>;
  getVoiceModel(id: string): Promise<VoiceModel | undefined>;
  listVoiceModels(): Promise<VoiceModel[]>;
  deleteVoiceModel(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private sessions: Map<string, SessionState>;
  private presets: Map<string, EffectSettings>;
  private voiceModels: Map<string, VoiceModel>;

  constructor() {
    this.sessions = new Map();
    this.presets = new Map();
    this.voiceModels = new Map();
  }

  async saveSessionState(sessionId: string, state: SessionState): Promise<void> {
    this.sessions.set(sessionId, state);
  }

  async getSessionState(sessionId: string): Promise<SessionState | undefined> {
    return this.sessions.get(sessionId);
  }

  async saveEffectPreset(name: string, settings: EffectSettings): Promise<void> {
    this.presets.set(name, settings);
  }

  async getEffectPreset(name: string): Promise<EffectSettings | undefined> {
    return this.presets.get(name);
  }

  async listEffectPresets(): Promise<string[]> {
    return Array.from(this.presets.keys());
  }

  async saveVoiceModel(voiceModel: VoiceModel): Promise<void> {
    this.voiceModels.set(voiceModel.id, voiceModel);
  }

  async getVoiceModel(id: string): Promise<VoiceModel | undefined> {
    return this.voiceModels.get(id);
  }

  async listVoiceModels(): Promise<VoiceModel[]> {
    return Array.from(this.voiceModels.values());
  }

  async deleteVoiceModel(id: string): Promise<boolean> {
    return this.voiceModels.delete(id);
  }
}

export const storage = new MemStorage();
