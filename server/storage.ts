import { 
  users, type User, type InsertUser,
  leadershipSlots, type LeadershipSlot, type InsertLeadershipSlot,
  territories, type Territory, type InsertTerritory,
  trailSteps, type TrailStep, type InsertTrailStep,
  events, type Event, type InsertEvent,
  siteSettings, type SiteSettings, type InsertSiteSettings
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getLeadershipSlots(): Promise<LeadershipSlot[]>;
  upsertLeadershipSlots(slots: InsertLeadershipSlot[]): Promise<LeadershipSlot[]>;
  
  getTerritories(): Promise<Territory[]>;
  upsertTerritory(territory: InsertTerritory): Promise<Territory>;
  upsertTerritories(territories: InsertTerritory[]): Promise<Territory[]>;
  
  getTrailSteps(): Promise<TrailStep[]>;
  upsertTrailSteps(steps: InsertTrailStep[]): Promise<TrailStep[]>;
  
  getEvents(): Promise<Event[]>;
  upsertEvents(evts: InsertEvent[]): Promise<Event[]>;
  deleteEvent(id: string): Promise<void>;
  
  getSiteSettings(): Promise<SiteSettings | undefined>;
  upsertSiteSettings(settings: InsertSiteSettings): Promise<SiteSettings>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getLeadershipSlots(): Promise<LeadershipSlot[]> {
    return db.select().from(leadershipSlots);
  }

  async upsertLeadershipSlots(slots: InsertLeadershipSlot[]): Promise<LeadershipSlot[]> {
    const results: LeadershipSlot[] = [];
    for (const slot of slots) {
      const [existing] = await db.select().from(leadershipSlots).where(eq(leadershipSlots.slotId, slot.slotId));
      if (existing) {
        const [updated] = await db.update(leadershipSlots)
          .set(slot)
          .where(eq(leadershipSlots.slotId, slot.slotId))
          .returning();
        results.push(updated);
      } else {
        const [inserted] = await db.insert(leadershipSlots).values(slot).returning();
        results.push(inserted);
      }
    }
    return results;
  }

  async getTerritories(): Promise<Territory[]> {
    return db.select().from(territories);
  }

  async upsertTerritory(territory: InsertTerritory): Promise<Territory> {
    const [existing] = await db.select().from(territories).where(eq(territories.id, territory.id));
    if (existing) {
      const [updated] = await db.update(territories)
        .set(territory)
        .where(eq(territories.id, territory.id))
        .returning();
      return updated;
    } else {
      const [inserted] = await db.insert(territories).values(territory).returning();
      return inserted;
    }
  }

  async upsertTerritories(terrs: InsertTerritory[]): Promise<Territory[]> {
    const results: Territory[] = [];
    for (const t of terrs) {
      results.push(await this.upsertTerritory(t));
    }
    return results;
  }

  async getTrailSteps(): Promise<TrailStep[]> {
    return db.select().from(trailSteps);
  }

  async upsertTrailSteps(steps: InsertTrailStep[]): Promise<TrailStep[]> {
    const results: TrailStep[] = [];
    for (const step of steps) {
      const [existing] = await db.select().from(trailSteps).where(eq(trailSteps.id, step.id));
      if (existing) {
        const [updated] = await db.update(trailSteps)
          .set(step)
          .where(eq(trailSteps.id, step.id))
          .returning();
        results.push(updated);
      } else {
        const [inserted] = await db.insert(trailSteps).values(step).returning();
        results.push(inserted);
      }
    }
    return results;
  }

  async getEvents(): Promise<Event[]> {
    return db.select().from(events);
  }

  async upsertEvents(evts: InsertEvent[]): Promise<Event[]> {
    const results: Event[] = [];
    for (const evt of evts) {
      const [existing] = await db.select().from(events).where(eq(events.id, evt.id));
      if (existing) {
        const [updated] = await db.update(events)
          .set(evt)
          .where(eq(events.id, evt.id))
          .returning();
        results.push(updated);
      } else {
        const [inserted] = await db.insert(events).values(evt).returning();
        results.push(inserted);
      }
    }
    return results;
  }

  async deleteEvent(id: string): Promise<void> {
    await db.delete(events).where(eq(events.id, id));
  }

  async getSiteSettings(): Promise<SiteSettings | undefined> {
    const [settings] = await db.select().from(siteSettings);
    return settings || undefined;
  }

  async upsertSiteSettings(settings: InsertSiteSettings): Promise<SiteSettings> {
    const existing = await this.getSiteSettings();
    if (existing) {
      const [updated] = await db.update(siteSettings)
        .set(settings)
        .where(eq(siteSettings.id, existing.id))
        .returning();
      return updated;
    } else {
      const [inserted] = await db.insert(siteSettings).values(settings).returning();
      return inserted;
    }
  }
}

export const storage = new DatabaseStorage();
