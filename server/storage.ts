import { 
  users, type User, type InsertUser,
  leadershipSlots, type LeadershipSlot, type InsertLeadershipSlot,
  territories, type Territory, type InsertTerritory,
  trailSteps, type TrailStep, type InsertTrailStep,
  events, type Event, type InsertEvent,
  siteSettings, type SiteSettings, type InsertSiteSettings,
  sessions, type Session, type InsertSession,
  authTerritories, type AuthTerritory, type InsertAuthTerritory,
  authDistricts, type AuthDistrict, type InsertAuthDistrict,
  authOutposts, type AuthOutpost, type InsertAuthOutpost,
  changeRequests, type ChangeRequest, type InsertChangeRequest,
  auditLog, type AuditLog, type InsertAuditLog,
  serviceEntries, type ServiceEntry, type InsertServiceEntry,
  contactMessages, type ContactMessage, type InsertContactMessage,
  credentials, type Credential, type InsertCredential,
  eventIdeas, type EventIdea, type InsertEventIdea
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, or } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserLastLogin(id: string): Promise<void>;
  getUsersByRole(minRole: number, maxRole: number): Promise<User[]>;
  getUsersByTerritory(territoryId: number): Promise<User[]>;
  getUsersByDistrict(districtId: number): Promise<User[]>;
  updateUserPassword(id: string, hashedPassword: string): Promise<void>;
  updateUserRole(id: string, role: number): Promise<void>;
  updateUser(id: string, data: { name?: string; status?: string }): Promise<void>;
  deleteUser(id: string): Promise<void>;
  getAllUsersWithDetails(): Promise<{
    id: string;
    name: string;
    email: string;
    role: number;
    fcfRank: string | null;
    territoryId: number | null;
    districtId: number | null;
    territoryName: string | null;
    districtName: string | null;
    outpostNumber: string | null;
    status: string;
    createdAt: Date;
    lastLoginAt: Date | null;
  }[]>;
  
  createSession(session: InsertSession): Promise<Session>;
  getSession(id: string): Promise<Session | undefined>;
  deleteSession(id: string): Promise<void>;
  deleteExpiredSessions(): Promise<void>;
  
  getAuthTerritories(): Promise<AuthTerritory[]>;
  getAuthTerritory(id: number): Promise<AuthTerritory | undefined>;
  createAuthTerritory(territory: InsertAuthTerritory): Promise<AuthTerritory>;
  
  getAuthDistricts(): Promise<AuthDistrict[]>;
  getAuthDistrictsByTerritory(territoryId: number): Promise<AuthDistrict[]>;
  getAuthDistrict(id: number): Promise<AuthDistrict | undefined>;
  createAuthDistrict(district: InsertAuthDistrict): Promise<AuthDistrict>;
  
  getAuthOutposts(): Promise<AuthOutpost[]>;
  getAuthOutpostsByDistrict(districtId: number): Promise<AuthOutpost[]>;
  getAuthOutpost(id: number): Promise<AuthOutpost | undefined>;
  createAuthOutpost(outpost: InsertAuthOutpost): Promise<AuthOutpost>;
  
  createChangeRequest(request: InsertChangeRequest): Promise<ChangeRequest>;
  getChangeRequests(scopeType?: string, scopeId?: number): Promise<ChangeRequest[]>;
  updateChangeRequestStatus(id: number, status: string, reviewedByUserId: string, reviewNotes?: string): Promise<ChangeRequest>;
  
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
  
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
  
  getServiceEntriesByUser(userId: string): Promise<ServiceEntry[]>;
  createServiceEntry(entry: InsertServiceEntry): Promise<ServiceEntry>;
  updateServiceEntry(id: number, userId: string, entry: Partial<InsertServiceEntry>): Promise<ServiceEntry | undefined>;
  deleteServiceEntry(id: number, userId: string): Promise<boolean>;
  getServiceEntry(id: number): Promise<ServiceEntry | undefined>;
  verifyServiceEntry(id: number, verifiedByUserId: string, status: "approved" | "denied"): Promise<ServiceEntry | undefined>;
  getServiceSummary(userId: string): Promise<{ approvedHours: number; approvedPoints: number; pendingHours: number; pendingPoints: number }>;
  
  createContactMessage(message: InsertContactMessage): Promise<ContactMessage>;
  getContactMessages(): Promise<ContactMessage[]>;
  
  getCredentialsByUser(userId: string): Promise<Credential[]>;
  getCredential(id: number): Promise<Credential | undefined>;
  createCredential(credential: InsertCredential): Promise<Credential>;
  updateCredential(id: number, userId: string, data: Partial<InsertCredential>): Promise<Credential | undefined>;
  deleteCredential(id: number, userId: string): Promise<boolean>;
  
  createEventIdea(idea: InsertEventIdea): Promise<EventIdea>;
  getEventIdeas(): Promise<EventIdea[]>;
  getEventIdeasByUser(userId: string): Promise<EventIdea[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserLastLogin(id: string): Promise<void> {
    await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, id));
  }

  async getUsersByRole(minRole: number, maxRole: number): Promise<User[]> {
    return db.select().from(users).where(and(gte(users.role, minRole), lte(users.role, maxRole)));
  }

  async getUsersByTerritory(territoryId: number): Promise<User[]> {
    return db.select().from(users).where(eq(users.territoryId, territoryId));
  }

  async getUsersByDistrict(districtId: number): Promise<User[]> {
    return db.select().from(users).where(eq(users.districtId, districtId));
  }

  async updateUserPassword(id: string, hashedPassword: string): Promise<void> {
    await db.update(users).set({ password: hashedPassword }).where(eq(users.id, id));
  }

  async updateUserRole(id: string, role: number): Promise<void> {
    await db.update(users).set({ role }).where(eq(users.id, id));
  }

  async updateUser(id: string, data: { name?: string; status?: string }): Promise<void> {
    const updateData: Partial<{ name: string; status: string }> = {};
    if (data.name) updateData.name = data.name;
    if (data.status) updateData.status = data.status;
    if (Object.keys(updateData).length > 0) {
      await db.update(users).set(updateData).where(eq(users.id, id));
    }
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(sessions).where(eq(sessions.userId, id));
    await db.delete(users).where(eq(users.id, id));
  }

  async getAllUsersWithDetails() {
    const results = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        fcfRank: users.fcfRank,
        territoryId: users.territoryId,
        districtId: users.districtId,
        outpostNumber: users.outpostNumber,
        status: users.status,
        createdAt: users.createdAt,
        lastLoginAt: users.lastLoginAt,
        territoryName: authTerritories.name,
        districtName: authDistricts.name,
      })
      .from(users)
      .leftJoin(authTerritories, eq(users.territoryId, authTerritories.id))
      .leftJoin(authDistricts, eq(users.districtId, authDistricts.id))
      .orderBy(users.createdAt);
    
    return results.map(r => ({
      id: r.id,
      name: r.name,
      email: r.email,
      role: r.role,
      fcfRank: r.fcfRank,
      territoryId: r.territoryId,
      districtId: r.districtId,
      territoryName: r.territoryName,
      districtName: r.districtName,
      outpostNumber: r.outpostNumber,
      status: r.status,
      createdAt: r.createdAt,
      lastLoginAt: r.lastLoginAt
    }));
  }

  async createSession(session: InsertSession): Promise<Session> {
    const [created] = await db.insert(sessions).values(session).returning();
    return created;
  }

  async getSession(id: string): Promise<Session | undefined> {
    const [session] = await db.select().from(sessions).where(eq(sessions.id, id));
    return session || undefined;
  }

  async deleteSession(id: string): Promise<void> {
    await db.delete(sessions).where(eq(sessions.id, id));
  }

  async deleteExpiredSessions(): Promise<void> {
    await db.delete(sessions).where(lte(sessions.expiresAt, new Date()));
  }

  async getAuthTerritories(): Promise<AuthTerritory[]> {
    return db.select().from(authTerritories);
  }

  async getAuthTerritory(id: number): Promise<AuthTerritory | undefined> {
    const [territory] = await db.select().from(authTerritories).where(eq(authTerritories.id, id));
    return territory || undefined;
  }

  async createAuthTerritory(territory: InsertAuthTerritory): Promise<AuthTerritory> {
    const [created] = await db.insert(authTerritories).values(territory).returning();
    return created;
  }

  async getAuthDistricts(): Promise<AuthDistrict[]> {
    return db.select().from(authDistricts);
  }

  async getAuthDistrictsByTerritory(territoryId: number): Promise<AuthDistrict[]> {
    return db.select().from(authDistricts).where(eq(authDistricts.territoryId, territoryId));
  }

  async getAuthDistrict(id: number): Promise<AuthDistrict | undefined> {
    const [district] = await db.select().from(authDistricts).where(eq(authDistricts.id, id));
    return district || undefined;
  }

  async createAuthDistrict(district: InsertAuthDistrict): Promise<AuthDistrict> {
    const [created] = await db.insert(authDistricts).values(district).returning();
    return created;
  }

  async getAuthOutposts(): Promise<AuthOutpost[]> {
    return db.select().from(authOutposts);
  }

  async getAuthOutpostsByDistrict(districtId: number): Promise<AuthOutpost[]> {
    return db.select().from(authOutposts).where(eq(authOutposts.districtId, districtId));
  }

  async getAuthOutpost(id: number): Promise<AuthOutpost | undefined> {
    const [outpost] = await db.select().from(authOutposts).where(eq(authOutposts.id, id));
    return outpost || undefined;
  }

  async createAuthOutpost(outpost: InsertAuthOutpost): Promise<AuthOutpost> {
    const [created] = await db.insert(authOutposts).values(outpost).returning();
    return created;
  }

  async createChangeRequest(request: InsertChangeRequest): Promise<ChangeRequest> {
    const [created] = await db.insert(changeRequests).values(request).returning();
    return created;
  }

  async getChangeRequests(scopeType?: string, scopeId?: number): Promise<ChangeRequest[]> {
    if (scopeType && scopeId) {
      return db.select().from(changeRequests).where(
        and(eq(changeRequests.scopeType, scopeType), eq(changeRequests.scopeId, scopeId))
      );
    }
    return db.select().from(changeRequests);
  }

  async updateChangeRequestStatus(id: number, status: string, reviewedByUserId: string, reviewNotes?: string): Promise<ChangeRequest> {
    const [updated] = await db.update(changeRequests).set({
      status,
      reviewedByUserId,
      reviewNotes,
      reviewedAt: new Date()
    }).where(eq(changeRequests.id, id)).returning();
    return updated;
  }

  async createAuditLog(log: InsertAuditLog): Promise<AuditLog> {
    const [created] = await db.insert(auditLog).values(log).returning();
    return created;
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

  async getServiceEntriesByUser(userId: string): Promise<ServiceEntry[]> {
    return db.select().from(serviceEntries)
      .where(eq(serviceEntries.userId, userId))
      .orderBy(serviceEntries.createdAt);
  }

  async createServiceEntry(entry: InsertServiceEntry): Promise<ServiceEntry> {
    const [created] = await db.insert(serviceEntries).values(entry).returning();
    return created;
  }

  async updateServiceEntry(id: number, userId: string, entry: Partial<InsertServiceEntry>): Promise<ServiceEntry | undefined> {
    const [existing] = await db.select().from(serviceEntries)
      .where(and(eq(serviceEntries.id, id), eq(serviceEntries.userId, userId), eq(serviceEntries.status, "pending")));
    if (!existing) return undefined;
    
    const [updated] = await db.update(serviceEntries)
      .set(entry)
      .where(eq(serviceEntries.id, id))
      .returning();
    return updated;
  }

  async deleteServiceEntry(id: number, userId: string): Promise<boolean> {
    const [existing] = await db.select().from(serviceEntries)
      .where(and(eq(serviceEntries.id, id), eq(serviceEntries.userId, userId), eq(serviceEntries.status, "pending")));
    if (!existing) return false;
    
    await db.delete(serviceEntries).where(eq(serviceEntries.id, id));
    return true;
  }

  async getServiceEntry(id: number): Promise<ServiceEntry | undefined> {
    const [entry] = await db.select().from(serviceEntries).where(eq(serviceEntries.id, id));
    return entry || undefined;
  }

  async verifyServiceEntry(id: number, verifiedByUserId: string, status: "approved" | "denied"): Promise<ServiceEntry | undefined> {
    const [existing] = await db.select().from(serviceEntries)
      .where(and(eq(serviceEntries.id, id), eq(serviceEntries.status, "pending")));
    if (!existing) return undefined;

    const [updated] = await db.update(serviceEntries)
      .set({ status, verifiedByUserId, verifiedAt: new Date() })
      .where(eq(serviceEntries.id, id))
      .returning();
    return updated;
  }

  async getServiceSummary(userId: string): Promise<{ approvedHours: number; approvedPoints: number; pendingHours: number; pendingPoints: number }> {
    const entries = await db.select().from(serviceEntries).where(eq(serviceEntries.userId, userId));
    
    let approvedHours = 0, approvedPoints = 0, pendingHours = 0, pendingPoints = 0;
    for (const entry of entries) {
      if (entry.status === "approved") {
        approvedHours += entry.hours;
        approvedPoints += entry.points;
      } else if (entry.status === "pending") {
        pendingHours += entry.hours;
        pendingPoints += entry.points;
      }
    }
    return { approvedHours, approvedPoints, pendingHours, pendingPoints };
  }

  async createContactMessage(message: InsertContactMessage): Promise<ContactMessage> {
    const [created] = await db.insert(contactMessages).values(message).returning();
    return created;
  }

  async getContactMessages(): Promise<ContactMessage[]> {
    return db.select().from(contactMessages).orderBy(contactMessages.createdAt);
  }

  async getCredentialsByUser(userId: string): Promise<Credential[]> {
    return db.select().from(credentials).where(eq(credentials.userId, userId)).orderBy(credentials.createdAt);
  }

  async getCredential(id: number): Promise<Credential | undefined> {
    const [credential] = await db.select().from(credentials).where(eq(credentials.id, id));
    return credential || undefined;
  }

  async createCredential(credential: InsertCredential): Promise<Credential> {
    const [created] = await db.insert(credentials).values(credential).returning();
    return created;
  }

  async updateCredential(id: number, userId: string, data: Partial<InsertCredential>): Promise<Credential | undefined> {
    const [existing] = await db.select().from(credentials)
      .where(and(eq(credentials.id, id), eq(credentials.userId, userId)));
    if (!existing) return undefined;

    const [updated] = await db.update(credentials)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(credentials.id, id))
      .returning();
    return updated;
  }

  async deleteCredential(id: number, userId: string): Promise<boolean> {
    const [existing] = await db.select().from(credentials)
      .where(and(eq(credentials.id, id), eq(credentials.userId, userId)));
    if (!existing) return false;

    await db.delete(credentials).where(eq(credentials.id, id));
    return true;
  }

  async createEventIdea(idea: InsertEventIdea): Promise<EventIdea> {
    const [created] = await db.insert(eventIdeas).values(idea).returning();
    return created;
  }

  async getEventIdeas(): Promise<EventIdea[]> {
    return db.select().from(eventIdeas).orderBy(eventIdeas.createdAt);
  }

  async getEventIdeasByUser(userId: string): Promise<EventIdea[]> {
    return db.select().from(eventIdeas).where(eq(eventIdeas.userId, userId)).orderBy(eventIdeas.createdAt);
  }
}

export const storage = new DatabaseStorage();
