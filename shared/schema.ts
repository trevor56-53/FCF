import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, jsonb, integer, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const authTerritories = pgTable("auth_territories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAuthTerritorySchema = createInsertSchema(authTerritories).omit({ id: true, createdAt: true });
export type InsertAuthTerritory = z.infer<typeof insertAuthTerritorySchema>;
export type AuthTerritory = typeof authTerritories.$inferSelect;

export const authDistricts = pgTable("auth_districts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  territoryId: integer("territory_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAuthDistrictSchema = createInsertSchema(authDistricts).omit({ id: true, createdAt: true });
export type InsertAuthDistrict = z.infer<typeof insertAuthDistrictSchema>;
export type AuthDistrict = typeof authDistricts.$inferSelect;

export const authOutposts = pgTable("auth_outposts", {
  id: serial("id").primaryKey(),
  outpostNumber: text("outpost_number").notNull(),
  districtId: integer("district_id").notNull(),
  territoryId: integer("territory_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAuthOutpostSchema = createInsertSchema(authOutposts).omit({ id: true, createdAt: true });
export type InsertAuthOutpost = z.infer<typeof insertAuthOutpostSchema>;
export type AuthOutpost = typeof authOutposts.$inferSelect;

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: real("role").notNull().default(2),
  status: text("status").notNull().default("active"),
  fcfRank: text("fcf_rank"),
  territoryId: integer("territory_id"),
  districtId: integer("district_id"),
  outpostId: integer("outpost_id"),
  outpostNumber: text("outpost_number"),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({ 
  id: true, 
  createdAt: true, 
  lastLoginAt: true 
}).extend({
  role: z.number().optional(),
  status: z.string().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const changeRequests = pgTable("change_requests", {
  id: serial("id").primaryKey(),
  submittedByUserId: varchar("submitted_by_user_id").notNull(),
  scopeType: text("scope_type").notNull(),
  scopeId: integer("scope_id").notNull(),
  target: text("target").notNull(),
  payload: jsonb("payload").notNull(),
  status: text("status").notNull().default("pending"),
  reviewedByUserId: varchar("reviewed_by_user_id"),
  reviewNotes: text("review_notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  reviewedAt: timestamp("reviewed_at"),
});

export const insertChangeRequestSchema = createInsertSchema(changeRequests).omit({ 
  id: true, 
  createdAt: true, 
  reviewedAt: true,
  status: true,
  reviewedByUserId: true,
  reviewNotes: true
});
export type InsertChangeRequest = z.infer<typeof insertChangeRequestSchema>;
export type ChangeRequest = typeof changeRequests.$inferSelect;

export const auditLog = pgTable("audit_log", {
  id: serial("id").primaryKey(),
  actorUserId: varchar("actor_user_id"),
  actionType: text("action_type").notNull(),
  targetUserId: varchar("target_user_id"),
  targetId: text("target_id"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAuditLogSchema = createInsertSchema(auditLog).omit({ id: true, createdAt: true });
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLog.$inferSelect;

export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSessionSchema = createInsertSchema(sessions).omit({ id: true, createdAt: true });
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Session = typeof sessions.$inferSelect;

export const leadershipSlots = pgTable("leadership_slots", {
  id: serial("id").primaryKey(),
  slotId: text("slot_id").notNull().unique(),
  title: text("title").notNull(),
  personName: text("person_name").notNull(),
  nickname: text("nickname").notNull(),
  notes: text("notes").notNull(),
});

export const insertLeadershipSlotSchema = createInsertSchema(leadershipSlots).omit({ id: true });
export type InsertLeadershipSlot = z.infer<typeof insertLeadershipSlotSchema>;
export type LeadershipSlot = typeof leadershipSlots.$inferSelect;

export const territories = pgTable("territories", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  color: text("color").notNull(),
  leadership: jsonb("leadership").notNull(),
  contact: jsonb("contact").notNull(),
  chapters: jsonb("chapters").notNull(),
  camps: jsonb("camps").notNull(),
});

export const insertTerritorySchema = createInsertSchema(territories);
export type InsertTerritory = z.infer<typeof insertTerritorySchema>;
export type Territory = typeof territories.$inferSelect;

export const trailSteps = pgTable("trail_steps", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  level: text("level").notNull(),
  position: jsonb("position").notNull(),
  requirements: text("requirements"),
  fee: text("fee"),
});

export const insertTrailStepSchema = createInsertSchema(trailSteps);
export type InsertTrailStep = z.infer<typeof insertTrailStepSchema>;
export type TrailStep = typeof trailSteps.$inferSelect;

export const events = pgTable("events", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  date: text("date").notNull(),
  type: text("type").notNull(),
  location: text("location").notNull(),
  price: text("price").notNull(),
  imageUrl: text("image_url"),
  joiningTerritories: jsonb("joining_territories"),
});

export const insertEventSchema = createInsertSchema(events);
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof events.$inferSelect;

export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull(),
  motto: text("motto").notNull(),
  mottoTranslation: text("motto_translation").notNull(),
});

export const insertSiteSettingsSchema = createInsertSchema(siteSettings).omit({ id: true });
export type InsertSiteSettings = z.infer<typeof insertSiteSettingsSchema>;
export type SiteSettings = typeof siteSettings.$inferSelect;

export const serviceEntries = pgTable("service_entries", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  date: text("date").notNull(),
  hours: real("hours").notNull().default(0),
  points: real("points").notNull().default(0),
  description: text("description").notNull(),
  category: text("category").notNull().default("Service"),
  status: text("status").notNull().default("pending"),
  verifiedByUserId: varchar("verified_by_user_id"),
  verifiedAt: timestamp("verified_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertServiceEntrySchema = createInsertSchema(serviceEntries).omit({ 
  id: true, 
  createdAt: true,
  verifiedByUserId: true,
  verifiedAt: true,
  status: true
});
export type InsertServiceEntry = z.infer<typeof insertServiceEntrySchema>;
export type ServiceEntry = typeof serviceEntries.$inferSelect;

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  interests: text("interests").array().notNull().default([]),
  status: text("status").notNull().default("new"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertContactMessageSchema = createInsertSchema(contactMessages).omit({ 
  id: true, 
  createdAt: true,
  status: true
});
export type InsertContactMessage = z.infer<typeof insertContactMessageSchema>;
export type ContactMessage = typeof contactMessages.$inferSelect;

export const credentials = pgTable("credentials", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  fileUrl: text("file_url").notNull(),
  fileSize: integer("file_size"),
  mimeType: text("mime_type"),
  issueDate: text("issue_date"),
  expirationDate: text("expiration_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertCredentialSchema = createInsertSchema(credentials).omit({ 
  id: true, 
  createdAt: true,
  updatedAt: true
});
export type InsertCredential = z.infer<typeof insertCredentialSchema>;
export type Credential = typeof credentials.$inferSelect;

export const eventIdeas = pgTable("event_ideas", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  userName: text("user_name").notNull(),
  userEmail: text("user_email").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  eventType: text("event_type").notNull(),
  targetAudience: text("target_audience").notNull(),
  suggestedDate: text("suggested_date"),
  location: text("location"),
  status: text("status").notNull().default("pending"),
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertEventIdeaSchema = createInsertSchema(eventIdeas).omit({ 
  id: true, 
  createdAt: true,
  status: true,
  adminNotes: true
});
export type InsertEventIdea = z.infer<typeof insertEventIdeaSchema>;
export type EventIdea = typeof eventIdeas.$inferSelect;
