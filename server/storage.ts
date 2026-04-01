import { 
  users, type User, type InsertUser,
  leadershipSlots, type LeadershipSlot, type InsertLeadershipSlot,
  territories, type Territory, type InsertTerritory,
  trailSteps, type TrailStep, type InsertTrailStep,
  events, type Event, type InsertEvent,
  eventRegistrations, type EventRegistration, type InsertEventRegistration,
  siteSettings, type SiteSettings, type InsertSiteSettings,
  sessions, type Session, type InsertSession,
  authTerritories, type AuthTerritory, type InsertAuthTerritory,
  authChapters, type AuthChapter, type InsertAuthChapter,
  authDistricts, type AuthDistrict, type InsertAuthDistrict,
  authOutposts, type AuthOutpost, type InsertAuthOutpost,
  changeRequests, type ChangeRequest, type InsertChangeRequest,
  auditLog, type AuditLog, type InsertAuditLog,
  serviceEntries, type ServiceEntry, type InsertServiceEntry,
  contactMessages, type ContactMessage, type InsertContactMessage,
  credentials, type Credential, type InsertCredential,
  eventIdeas, type EventIdea, type InsertEventIdea,
  mentorProfiles, type MentorProfile, type InsertMentorProfile,
  menteeRequests, type MenteeRequest, type InsertMenteeRequest,
  mentorAssignments, type MentorAssignment, type InsertMentorAssignment,
  messageThreads, type MessageThread, type InsertMessageThread,
  messages, type Message, type InsertMessage,
  moderationEvents, type ModerationEvent, type InsertModerationEvent,
  trailProgress, type TrailProgress, type InsertTrailProgress,
  skillProgress, type SkillProgress, type InsertSkillProgress,
  skillWebProgress, type SkillWebProgress, type InsertSkillWebProgress,
  libraryDocuments, type LibraryDocument, type InsertLibraryDocument
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, or, desc, inArray, sql } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByName(name: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserLastLogin(id: string): Promise<void>;
  getUsersByRole(minRole: number, maxRole: number): Promise<User[]>;
  getUsersByTerritory(territoryId: number): Promise<User[]>;
  getUsersByDistrict(districtId: number): Promise<User[]>;
  getUsersByOutpost(districtId: number, outpostNumber: string): Promise<User[]>;
  updateUserPassword(id: string, hashedPassword: string): Promise<void>;
  updateUserRole(id: string, role: number): Promise<void>;
  updateUser(id: string, data: { name?: string; email?: string; status?: string; territoryId?: number | null; districtId?: number | null; outpostNumber?: string | null }): Promise<void>;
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
  
  getAuthChapters(): Promise<AuthChapter[]>;
  getAuthChaptersByTerritory(territoryId: number): Promise<AuthChapter[]>;
  getAuthChapter(id: number): Promise<AuthChapter | undefined>;
  createAuthChapter(chapter: InsertAuthChapter): Promise<AuthChapter>;
  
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
  createEvent(evt: InsertEvent): Promise<Event>;
  deleteEvent(id: string): Promise<void>;
  
  createEventRegistration(registration: InsertEventRegistration): Promise<EventRegistration>;
  getEventRegistrations(eventId: string): Promise<EventRegistration[]>;
  getUserEventRegistration(eventId: string, userId: string): Promise<EventRegistration | undefined>;
  
  getSiteSettings(): Promise<SiteSettings | undefined>;
  upsertSiteSettings(settings: InsertSiteSettings): Promise<SiteSettings>;
  updateSiteImageVersion(version: number): Promise<SiteSettings | undefined>;
  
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
  
  // Mentorship
  getMentorProfile(userId: string): Promise<MentorProfile | undefined>;
  createMentorProfile(profile: InsertMentorProfile): Promise<MentorProfile>;
  updateMentorProfile(userId: string, data: Partial<InsertMentorProfile>): Promise<MentorProfile | undefined>;
  getVerifiedMentorsByTerritory(territoryId: number): Promise<MentorProfile[]>;
  approveMentorBackgroundCheck(userId: string, approvedByUserId: string): Promise<MentorProfile | undefined>;
  denyMentorBackgroundCheck(userId: string): Promise<MentorProfile | undefined>;
  
  getMenteeRequest(id: number): Promise<MenteeRequest | undefined>;
  getMenteeRequestByUser(userId: string): Promise<MenteeRequest | undefined>;
  getOpenMenteeRequestsByTerritory(territoryId: number): Promise<MenteeRequest[]>;
  getAllMenteeRequests(): Promise<MenteeRequest[]>;
  createMenteeRequest(request: InsertMenteeRequest): Promise<MenteeRequest>;
  updateMenteeRequestStatus(id: number, status: string): Promise<MenteeRequest | undefined>;
  
  getMentorAssignment(id: number): Promise<MentorAssignment | undefined>;
  getMentorAssignmentsByMentor(mentorUserId: string): Promise<MentorAssignment[]>;
  getMentorAssignmentsByMentee(menteeUserId: string): Promise<MentorAssignment[]>;
  getActiveMentorAssignment(menteeUserId: string): Promise<MentorAssignment | undefined>;
  getAllMentorAssignments(): Promise<MentorAssignment[]>;
  createMentorAssignment(assignment: InsertMentorAssignment): Promise<MentorAssignment>;
  endMentorAssignment(id: number): Promise<MentorAssignment | undefined>;
  
  getMessageThread(id: number): Promise<MessageThread | undefined>;
  getMessageThreadByAssignment(assignmentId: number): Promise<MessageThread | undefined>;
  getMessageThreadsByUser(userId: string): Promise<MessageThread[]>;
  getAllMessageThreads(): Promise<MessageThread[]>;
  createMessageThread(thread: InsertMessageThread): Promise<MessageThread>;
  lockMessageThread(id: number): Promise<MessageThread | undefined>;
  unlockMessageThread(id: number): Promise<MessageThread | undefined>;
  
  getMessagesByThread(threadId: number): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  
  createModerationEvent(event: InsertModerationEvent): Promise<ModerationEvent>;
  getModerationEventsByThread(threadId: number): Promise<ModerationEvent[]>;
  getAllModerationEvents(): Promise<ModerationEvent[]>;
  
  // Library Documents
  getLibraryDocuments(): Promise<LibraryDocument[]>;
  getLibraryDocument(docKey: string): Promise<LibraryDocument | undefined>;
  upsertLibraryDocument(doc: InsertLibraryDocument): Promise<LibraryDocument>;
  updateLibraryDocumentLocal(docKey: string, localPath: string, fileSize: number): Promise<LibraryDocument | undefined>;
  markLibraryDocumentBroken(docKey: string, error: string): Promise<LibraryDocument | undefined>;
  
  // Trail Progress
  getTrailProgress(userId: string, mapKey: string): Promise<TrailProgress | undefined>;
  upsertTrailProgress(userId: string, mapKey: string, completedSubItems: string[]): Promise<TrailProgress>;
  
  // Skill Progress
  getSkillProgress(userId: string, trailKey: string): Promise<SkillProgress | undefined>;
  getAllSkillProgressForUser(userId: string): Promise<SkillProgress[]>;
  upsertSkillProgress(userId: string, trailKey: string, itemStatuses: Record<string, string>): Promise<SkillProgress>;
  
  // Skill Web Progress (shared requirement system)
  getSkillWebProgress(userId: string): Promise<SkillWebProgress | undefined>;
  upsertSkillWebProgress(userId: string, completedRequirementIds: string[]): Promise<SkillWebProgress>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(sql`lower(${users.email}) = lower(${email})`);
    return user || undefined;
  }

  async getUserByName(name: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(sql`lower(${users.name}) = lower(${name})`);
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

  async getUsersByOutpost(districtId: number, outpostNumber: string): Promise<User[]> {
    return db.select().from(users).where(
      and(
        eq(users.districtId, districtId),
        eq(users.outpostNumber, outpostNumber)
      )
    );
  }

  async updateUserPassword(id: string, hashedPassword: string): Promise<void> {
    await db.update(users).set({ password: hashedPassword }).where(eq(users.id, id));
  }

  async updateUserRole(id: string, role: number): Promise<void> {
    await db.update(users).set({ role }).where(eq(users.id, id));
  }

  async updateUser(id: string, data: { name?: string; email?: string; status?: string; territoryId?: number | null; districtId?: number | null; outpostNumber?: string | null }): Promise<void> {
    const updateData: Partial<{ name: string; email: string; status: string; territoryId: number | null; districtId: number | null; outpostNumber: string | null }> = {};
    if (data.name) updateData.name = data.name;
    if (data.email) updateData.email = data.email;
    if (data.status) updateData.status = data.status;
    if (data.territoryId !== undefined) updateData.territoryId = data.territoryId;
    if (data.districtId !== undefined) updateData.districtId = data.districtId;
    if (data.outpostNumber !== undefined) updateData.outpostNumber = data.outpostNumber;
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

  async getAuthChapters(): Promise<AuthChapter[]> {
    return db.select().from(authChapters);
  }

  async getAuthChaptersByTerritory(territoryId: number): Promise<AuthChapter[]> {
    return db.select().from(authChapters).where(eq(authChapters.territoryId, territoryId));
  }

  async getAuthChapter(id: number): Promise<AuthChapter | undefined> {
    const [chapter] = await db.select().from(authChapters).where(eq(authChapters.id, id));
    return chapter || undefined;
  }

  async createAuthChapter(chapter: InsertAuthChapter): Promise<AuthChapter> {
    const [created] = await db.insert(authChapters).values(chapter).returning();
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

  async createEvent(evt: InsertEvent): Promise<Event> {
    const [inserted] = await db.insert(events).values(evt).returning();
    return inserted;
  }

  async deleteEvent(id: string): Promise<void> {
    await db.delete(events).where(eq(events.id, id));
  }

  async createEventRegistration(registration: InsertEventRegistration): Promise<EventRegistration> {
    const [inserted] = await db.insert(eventRegistrations).values(registration).returning();
    return inserted;
  }

  async getEventRegistrations(eventId: string): Promise<EventRegistration[]> {
    return db.select().from(eventRegistrations).where(eq(eventRegistrations.eventId, eventId)).orderBy(desc(eventRegistrations.createdAt));
  }

  async getUserEventRegistration(eventId: string, userId: string): Promise<EventRegistration | undefined> {
    const [registration] = await db.select().from(eventRegistrations)
      .where(and(eq(eventRegistrations.eventId, eventId), eq(eventRegistrations.userId, userId)));
    return registration || undefined;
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

  async updateSiteImageVersion(version: number): Promise<SiteSettings | undefined> {
    const existing = await this.getSiteSettings();
    if (!existing) return undefined;
    const [updated] = await db.update(siteSettings)
      .set({ 
        siteHeroImagePath: "/uploads/site-hero.jpg",
        siteHeroImageVersion: version 
      })
      .where(eq(siteSettings.id, existing.id))
      .returning();
    return updated;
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

  async getPendingServiceEntries(): Promise<ServiceEntry[]> {
    return db.select().from(serviceEntries)
      .where(eq(serviceEntries.status, "pending"))
      .orderBy(serviceEntries.createdAt);
  }

  async getPendingEventIdeas(): Promise<EventIdea[]> {
    return db.select().from(eventIdeas)
      .where(eq(eventIdeas.status, "pending"))
      .orderBy(eventIdeas.createdAt);
  }

  async getPendingMentorProfiles(): Promise<MentorProfile[]> {
    return db.select().from(mentorProfiles)
      .where(eq(mentorProfiles.backgroundCheckStatus, "PENDING"))
      .orderBy(mentorProfiles.createdAt);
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

  // Mentorship - Mentor Profiles
  async getMentorProfile(userId: string): Promise<MentorProfile | undefined> {
    const [profile] = await db.select().from(mentorProfiles).where(eq(mentorProfiles.userId, userId));
    return profile || undefined;
  }

  async createMentorProfile(profile: InsertMentorProfile): Promise<MentorProfile> {
    const [created] = await db.insert(mentorProfiles).values(profile).returning();
    return created;
  }

  async updateMentorProfile(userId: string, data: Partial<InsertMentorProfile>): Promise<MentorProfile | undefined> {
    const [existing] = await db.select().from(mentorProfiles).where(eq(mentorProfiles.userId, userId));
    if (!existing) return undefined;
    
    const [updated] = await db.update(mentorProfiles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(mentorProfiles.userId, userId))
      .returning();
    return updated;
  }

  async getVerifiedMentorsByTerritory(territoryId: number): Promise<MentorProfile[]> {
    return db.select().from(mentorProfiles).where(
      and(
        eq(mentorProfiles.territoryId, territoryId),
        eq(mentorProfiles.backgroundCheckStatus, "APPROVED"),
        eq(mentorProfiles.isActiveMentor, true),
        eq(mentorProfiles.emailVerified, true)
      )
    );
  }

  async approveMentorBackgroundCheck(userId: string, approvedByUserId: string): Promise<MentorProfile | undefined> {
    const [updated] = await db.update(mentorProfiles)
      .set({ 
        backgroundCheckStatus: "APPROVED",
        backgroundCheckApprovedAt: new Date(),
        backgroundCheckApprovedBy: approvedByUserId,
        isActiveMentor: true,
        updatedAt: new Date()
      })
      .where(eq(mentorProfiles.userId, userId))
      .returning();
    return updated;
  }

  async denyMentorBackgroundCheck(userId: string): Promise<MentorProfile | undefined> {
    const [updated] = await db.update(mentorProfiles)
      .set({ 
        backgroundCheckStatus: "REJECTED",
        isActiveMentor: false,
        updatedAt: new Date()
      })
      .where(eq(mentorProfiles.userId, userId))
      .returning();
    return updated;
  }

  // Mentorship - Mentee Requests
  async getMenteeRequest(id: number): Promise<MenteeRequest | undefined> {
    const [request] = await db.select().from(menteeRequests).where(eq(menteeRequests.id, id));
    return request || undefined;
  }

  async getMenteeRequestByUser(userId: string): Promise<MenteeRequest | undefined> {
    const [request] = await db.select().from(menteeRequests)
      .where(and(eq(menteeRequests.menteeUserId, userId), eq(menteeRequests.status, "OPEN")));
    return request || undefined;
  }

  async getOpenMenteeRequestsByTerritory(territoryId: number): Promise<MenteeRequest[]> {
    return db.select().from(menteeRequests).where(
      and(
        eq(menteeRequests.territoryId, territoryId),
        eq(menteeRequests.status, "OPEN")
      )
    ).orderBy(desc(menteeRequests.createdAt));
  }

  async getAllMenteeRequests(): Promise<MenteeRequest[]> {
    return db.select().from(menteeRequests).orderBy(desc(menteeRequests.createdAt));
  }

  async createMenteeRequest(request: InsertMenteeRequest): Promise<MenteeRequest> {
    const [created] = await db.insert(menteeRequests).values(request).returning();
    return created;
  }

  async updateMenteeRequestStatus(id: number, status: string): Promise<MenteeRequest | undefined> {
    const [updated] = await db.update(menteeRequests)
      .set({ status, updatedAt: new Date() })
      .where(eq(menteeRequests.id, id))
      .returning();
    return updated;
  }

  // Mentorship - Assignments
  async getMentorAssignment(id: number): Promise<MentorAssignment | undefined> {
    const [assignment] = await db.select().from(mentorAssignments).where(eq(mentorAssignments.id, id));
    return assignment || undefined;
  }

  async getMentorAssignmentsByMentor(mentorUserId: string): Promise<MentorAssignment[]> {
    return db.select().from(mentorAssignments).where(eq(mentorAssignments.mentorUserId, mentorUserId));
  }

  async getMentorAssignmentsByMentee(menteeUserId: string): Promise<MentorAssignment[]> {
    return db.select().from(mentorAssignments).where(eq(mentorAssignments.menteeUserId, menteeUserId));
  }

  async getActiveMentorAssignment(menteeUserId: string): Promise<MentorAssignment | undefined> {
    const [assignment] = await db.select().from(mentorAssignments).where(
      and(
        eq(mentorAssignments.menteeUserId, menteeUserId),
        eq(mentorAssignments.status, "ACTIVE")
      )
    );
    return assignment || undefined;
  }

  async getAllMentorAssignments(): Promise<MentorAssignment[]> {
    return db.select().from(mentorAssignments).orderBy(desc(mentorAssignments.createdAt));
  }

  async createMentorAssignment(assignment: InsertMentorAssignment): Promise<MentorAssignment> {
    const [created] = await db.insert(mentorAssignments).values(assignment).returning();
    return created;
  }

  async endMentorAssignment(id: number): Promise<MentorAssignment | undefined> {
    const [updated] = await db.update(mentorAssignments)
      .set({ status: "ENDED", endedAt: new Date() })
      .where(eq(mentorAssignments.id, id))
      .returning();
    return updated;
  }

  // Mentorship - Message Threads
  async getMessageThread(id: number): Promise<MessageThread | undefined> {
    const [thread] = await db.select().from(messageThreads).where(eq(messageThreads.id, id));
    return thread || undefined;
  }

  async getMessageThreadByAssignment(assignmentId: number): Promise<MessageThread | undefined> {
    const [thread] = await db.select().from(messageThreads).where(eq(messageThreads.assignmentId, assignmentId));
    return thread || undefined;
  }

  async getMessageThreadsByUser(userId: string): Promise<MessageThread[]> {
    return db.select().from(messageThreads).where(
      or(
        eq(messageThreads.mentorUserId, userId),
        eq(messageThreads.menteeUserId, userId)
      )
    ).orderBy(desc(messageThreads.lastMessageAt));
  }

  async getAllMessageThreads(): Promise<MessageThread[]> {
    return db.select().from(messageThreads).orderBy(desc(messageThreads.lastMessageAt));
  }

  async createMessageThread(thread: InsertMessageThread): Promise<MessageThread> {
    const [created] = await db.insert(messageThreads).values(thread).returning();
    return created;
  }

  async lockMessageThread(id: number): Promise<MessageThread | undefined> {
    const [updated] = await db.update(messageThreads)
      .set({ isLocked: true })
      .where(eq(messageThreads.id, id))
      .returning();
    return updated;
  }

  async unlockMessageThread(id: number): Promise<MessageThread | undefined> {
    const [updated] = await db.update(messageThreads)
      .set({ isLocked: false })
      .where(eq(messageThreads.id, id))
      .returning();
    return updated;
  }

  // Mentorship - Messages
  async getMessagesByThread(threadId: number): Promise<Message[]> {
    return db.select().from(messages).where(eq(messages.threadId, threadId)).orderBy(messages.createdAt);
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [created] = await db.insert(messages).values(message).returning();
    // Update thread's lastMessageAt
    await db.update(messageThreads)
      .set({ lastMessageAt: new Date() })
      .where(eq(messageThreads.id, message.threadId));
    return created;
  }

  // Mentorship - Moderation Events
  async createModerationEvent(event: InsertModerationEvent): Promise<ModerationEvent> {
    const [created] = await db.insert(moderationEvents).values(event).returning();
    return created;
  }

  async getModerationEventsByThread(threadId: number): Promise<ModerationEvent[]> {
    return db.select().from(moderationEvents).where(eq(moderationEvents.threadId, threadId)).orderBy(desc(moderationEvents.createdAt));
  }

  async getAllModerationEvents(): Promise<ModerationEvent[]> {
    return db.select().from(moderationEvents).orderBy(desc(moderationEvents.createdAt));
  }

  // Trail Progress - per user advancement tracking
  async getTrailProgress(userId: string, mapKey: string): Promise<TrailProgress | undefined> {
    const [progress] = await db.select().from(trailProgress).where(
      and(eq(trailProgress.userId, userId), eq(trailProgress.mapKey, mapKey))
    );
    return progress || undefined;
  }

  async getAllTrailProgressForUser(userId: string): Promise<TrailProgress[]> {
    return db.select().from(trailProgress).where(eq(trailProgress.userId, userId));
  }

  async upsertTrailProgress(userId: string, mapKey: string, completedSubItems: string[]): Promise<TrailProgress> {
    const existing = await this.getTrailProgress(userId, mapKey);
    if (existing) {
      const [updated] = await db.update(trailProgress)
        .set({ completedSubItems, updatedAt: new Date() })
        .where(and(eq(trailProgress.userId, userId), eq(trailProgress.mapKey, mapKey)))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(trailProgress)
        .values({ userId, mapKey, completedSubItems })
        .returning();
      return created;
    }
  }

  async getLibraryDocuments(): Promise<LibraryDocument[]> {
    return db.select().from(libraryDocuments).orderBy(libraryDocuments.category, libraryDocuments.title);
  }

  async getLibraryDocument(docKey: string): Promise<LibraryDocument | undefined> {
    const [doc] = await db.select().from(libraryDocuments).where(eq(libraryDocuments.docKey, docKey));
    return doc || undefined;
  }

  async upsertLibraryDocument(doc: InsertLibraryDocument): Promise<LibraryDocument> {
    const existing = await this.getLibraryDocument(doc.docKey);
    if (existing) {
      const [updated] = await db.update(libraryDocuments)
        .set({ ...doc, updatedAt: new Date() })
        .where(eq(libraryDocuments.docKey, doc.docKey))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(libraryDocuments).values(doc).returning();
      return created;
    }
  }

  async updateLibraryDocumentLocal(docKey: string, localPath: string, fileSize: number): Promise<LibraryDocument | undefined> {
    const [updated] = await db.update(libraryDocuments)
      .set({ 
        localPath, 
        fileSize, 
        isLocal: true, 
        isBroken: false, 
        lastError: null,
        syncedAt: new Date(),
        updatedAt: new Date() 
      })
      .where(eq(libraryDocuments.docKey, docKey))
      .returning();
    return updated || undefined;
  }

  async markLibraryDocumentBroken(docKey: string, error: string): Promise<LibraryDocument | undefined> {
    const [updated] = await db.update(libraryDocuments)
      .set({ 
        isBroken: true, 
        lastError: error,
        updatedAt: new Date() 
      })
      .where(eq(libraryDocuments.docKey, docKey))
      .returning();
    return updated || undefined;
  }

  // Skill Progress - per user skill trail tracking
  async getSkillProgress(userId: string, trailKey: string): Promise<SkillProgress | undefined> {
    const [progress] = await db.select().from(skillProgress).where(
      and(eq(skillProgress.userId, userId), eq(skillProgress.trailKey, trailKey))
    );
    return progress || undefined;
  }

  async getAllSkillProgressForUser(userId: string): Promise<SkillProgress[]> {
    return db.select().from(skillProgress).where(eq(skillProgress.userId, userId));
  }

  async upsertSkillProgress(userId: string, trailKey: string, itemStatuses: Record<string, string>): Promise<SkillProgress> {
    const existing = await this.getSkillProgress(userId, trailKey);
    if (existing) {
      const [updated] = await db.update(skillProgress)
        .set({ itemStatuses, updatedAt: new Date() })
        .where(and(eq(skillProgress.userId, userId), eq(skillProgress.trailKey, trailKey)))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(skillProgress)
        .values({ userId, trailKey, itemStatuses })
        .returning();
      return created;
    }
  }

  async getSkillWebProgress(userId: string): Promise<SkillWebProgress | undefined> {
    const [progress] = await db.select().from(skillWebProgress).where(eq(skillWebProgress.userId, userId));
    return progress || undefined;
  }

  async upsertSkillWebProgress(userId: string, completedRequirementIds: string[]): Promise<SkillWebProgress> {
    const existing = await this.getSkillWebProgress(userId);
    if (existing) {
      const [updated] = await db.update(skillWebProgress)
        .set({ completedRequirementIds, updatedAt: new Date() })
        .where(eq(skillWebProgress.userId, userId))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(skillWebProgress)
        .values({ userId, completedRequirementIds })
        .returning();
      return created;
    }
  }
}

export const storage = new DatabaseStorage();
