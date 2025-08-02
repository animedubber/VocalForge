import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { type VoiceModel } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Voice Model Management Routes
  
  // Get all voice models
  app.get("/api/voice-models", async (req, res) => {
    try {
      const voiceModels = await storage.listVoiceModels();
      res.json(voiceModels);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch voice models" });
    }
  });

  // Add new voice model
  app.post("/api/voice-models", async (req, res) => {
    try {
      const { name, url } = req.body;
      
      if (!name || !url) {
        return res.status(400).json({ error: "Name and URL are required" });
      }

      // Validate URL format
      try {
        new URL(url);
      } catch {
        return res.status(400).json({ error: "Invalid URL format" });
      }

      const voiceModel: VoiceModel = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        name: name.trim(),
        url: url.trim(),
        isActive: false,
        dateAdded: new Date()
      };

      await storage.saveVoiceModel(voiceModel);
      res.status(201).json(voiceModel);
    } catch (error) {
      res.status(500).json({ error: "Failed to save voice model" });
    }
  });

  // Update voice model
  app.put("/api/voice-models/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const existingModel = await storage.getVoiceModel(id);
      
      if (!existingModel) {
        return res.status(404).json({ error: "Voice model not found" });
      }

      const updatedModel = { ...existingModel, ...req.body };
      await storage.saveVoiceModel(updatedModel);
      res.json(updatedModel);
    } catch (error) {
      res.status(500).json({ error: "Failed to update voice model" });
    }
  });

  // Delete voice model
  app.delete("/api/voice-models/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteVoiceModel(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Voice model not found" });
      }

      res.json({ message: "Voice model deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete voice model" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
