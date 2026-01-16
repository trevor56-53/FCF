import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertLeadershipSlotSchema, 
  insertTerritorySchema, 
  insertTrailStepSchema, 
  insertEventSchema, 
  insertSiteSettingsSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/leadership", async (req, res) => {
    try {
      const slots = await storage.getLeadershipSlots();
      res.json(slots);
    } catch (error) {
      console.error("Error fetching leadership slots:", error);
      res.status(500).json({ error: "Failed to fetch leadership slots" });
    }
  });

  app.post("/api/leadership", async (req, res) => {
    try {
      const slotsSchema = z.array(insertLeadershipSlotSchema);
      const parsed = slotsSchema.parse(req.body);
      const slots = await storage.upsertLeadershipSlots(parsed);
      console.log("Leadership slots saved successfully");
      res.json(slots);
    } catch (error) {
      console.error("Error saving leadership slots:", error);
      res.status(500).json({ error: "Failed to save leadership slots" });
    }
  });

  app.get("/api/territories", async (req, res) => {
    try {
      const terrs = await storage.getTerritories();
      res.json(terrs);
    } catch (error) {
      console.error("Error fetching territories:", error);
      res.status(500).json({ error: "Failed to fetch territories" });
    }
  });

  app.post("/api/territories", async (req, res) => {
    try {
      const territoriesSchema = z.array(insertTerritorySchema);
      const parsed = territoriesSchema.parse(req.body);
      const terrs = await storage.upsertTerritories(parsed);
      console.log("Territories saved successfully");
      res.json(terrs);
    } catch (error) {
      console.error("Error saving territories:", error);
      res.status(500).json({ error: "Failed to save territories" });
    }
  });

  app.get("/api/trail", async (req, res) => {
    try {
      const steps = await storage.getTrailSteps();
      res.json(steps);
    } catch (error) {
      console.error("Error fetching trail steps:", error);
      res.status(500).json({ error: "Failed to fetch trail steps" });
    }
  });

  app.post("/api/trail", async (req, res) => {
    try {
      const stepsSchema = z.array(insertTrailStepSchema);
      const parsed = stepsSchema.parse(req.body);
      const steps = await storage.upsertTrailSteps(parsed);
      console.log("Trail steps saved successfully");
      res.json(steps);
    } catch (error) {
      console.error("Error saving trail steps:", error);
      res.status(500).json({ error: "Failed to save trail steps" });
    }
  });

  app.get("/api/events", async (req, res) => {
    try {
      const evts = await storage.getEvents();
      res.json(evts);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ error: "Failed to fetch events" });
    }
  });

  app.post("/api/events", async (req, res) => {
    try {
      const eventsSchema = z.array(insertEventSchema);
      const parsed = eventsSchema.parse(req.body);
      const evts = await storage.upsertEvents(parsed);
      console.log("Events saved successfully");
      res.json(evts);
    } catch (error) {
      console.error("Error saving events:", error);
      res.status(500).json({ error: "Failed to save events" });
    }
  });

  app.delete("/api/events/:id", async (req, res) => {
    try {
      await storage.deleteEvent(req.params.id);
      console.log("Event deleted successfully:", req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting event:", error);
      res.status(500).json({ error: "Failed to delete event" });
    }
  });

  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getSiteSettings();
      res.json(settings || null);
    } catch (error) {
      console.error("Error fetching site settings:", error);
      res.status(500).json({ error: "Failed to fetch site settings" });
    }
  });

  app.post("/api/settings", async (req, res) => {
    try {
      const parsed = insertSiteSettingsSchema.parse(req.body);
      const settings = await storage.upsertSiteSettings(parsed);
      console.log("Site settings saved successfully");
      res.json(settings);
    } catch (error) {
      console.error("Error saving site settings:", error);
      res.status(500).json({ error: "Failed to save site settings" });
    }
  });

  return httpServer;
}
