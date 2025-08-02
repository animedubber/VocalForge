import { type EffectSettings, type SessionState } from "@shared/schema";

// Storage interface for VoiceFX Studio
// Currently storing session states and effect presets in memory

export interface IStorage {
  saveSessionState(sessionId: string, state: SessionState): Promise<void>;
  getSessionState(sessionId: string): Promise<SessionState | undefined>;
  saveEffectPreset(name: string, settings: EffectSettings): Promise<void>;
  getEffectPreset(name: string): Promise<EffectSettings | undefined>;
  listEffectPresets(): Promise<string[]>;
}

export class MemStorage implements IStorage {
  private sessions: Map<string, SessionState>;
  private presets: Map<string, EffectSettings>;

  constructor() {
    this.sessions = new Map();
    this.presets = new Map();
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
}

export const storage = new MemStorage();
