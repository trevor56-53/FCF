import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, jsonb, integer, timestamp, real, boolean, bigint, unique } from "drizzle-orm/pg-core";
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

export const authChapters = pgTable("auth_chapters", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  territoryId: integer("territory_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAuthChapterSchema = createInsertSchema(authChapters).omit({ id: true, createdAt: true });
export type InsertAuthChapter = z.infer<typeof insertAuthChapterSchema>;
export type AuthChapter = typeof authChapters.$inferSelect;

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
  registrationLink: text("registration_link"),
});

export const insertEventSchema = createInsertSchema(events);
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof events.$inferSelect;

export const eventRegistrations = pgTable("event_registrations", {
  id: serial("id").primaryKey(),
  eventId: text("event_id").notNull(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  chapter: text("chapter"),
  outpost: text("outpost"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  unique().on(table.eventId, table.userId),
]);

export const insertEventRegistrationSchema = createInsertSchema(eventRegistrations).omit({ id: true, createdAt: true });
export type InsertEventRegistration = z.infer<typeof insertEventRegistrationSchema>;
export type EventRegistration = typeof eventRegistrations.$inferSelect;

export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull(),
  motto: text("motto").notNull(),
  mottoTranslation: text("motto_translation").notNull(),
  siteHeroImagePath: text("site_hero_image_path").default("/uploads/site-hero.jpg"),
  siteHeroImageVersion: bigint("site_hero_image_version", { mode: "number" }).default(0),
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
  type: text("type").notNull(), // 'card' or 'certificate'
  frontPhotoUrl: text("front_photo_url"),
  backPhotoUrl: text("back_photo_url"),
  fileUrl: text("file_url").notNull(),
  fileSize: integer("file_size"),
  mimeType: text("mime_type"),
  issueDate: text("issue_date"),
  expirationDate: text("expiration_date"),
  extractedData: jsonb("extracted_data"), // AI-extracted information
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

// ============ MENTORSHIP SYSTEM ============

export const FCF_LEVELS = ["PRE_FCF", "FRONTIERSMEN", "BUCKSKIN", "WILDERNESS"] as const;
export type FcfLevel = typeof FCF_LEVELS[number];

export const mentorProfiles = pgTable("mentor_profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().unique(),
  territoryId: integer("territory_id").notNull(),
  fcfLevel: text("fcf_level").notNull(),
  bioShort: text("bio_short"),
  skillsTags: text("skills_tags"),
  emailVerified: boolean("email_verified").default(false).notNull(),
  backgroundCheckStatus: text("background_check_status").default("PENDING").notNull(),
  backgroundCheckApprovedAt: timestamp("background_check_approved_at"),
  backgroundCheckApprovedBy: varchar("background_check_approved_by"),
  isActiveMentor: boolean("is_active_mentor").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertMentorProfileSchema = createInsertSchema(mentorProfiles).omit({ 
  id: true, 
  createdAt: true,
  updatedAt: true,
  backgroundCheckApprovedAt: true,
  backgroundCheckApprovedBy: true
});
export type InsertMentorProfile = z.infer<typeof insertMentorProfileSchema>;
export type MentorProfile = typeof mentorProfiles.$inferSelect;

export const menteeRequests = pgTable("mentee_requests", {
  id: serial("id").primaryKey(),
  menteeUserId: varchar("mentee_user_id").notNull(),
  territoryId: integer("territory_id").notNull(),
  menteeFcfLevel: text("mentee_fcf_level").notNull(),
  targetStepId: text("target_step_id"),
  helpTopic: text("help_topic").notNull(),
  note: text("note"),
  status: text("status").default("OPEN").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertMenteeRequestSchema = createInsertSchema(menteeRequests).omit({ 
  id: true, 
  createdAt: true,
  updatedAt: true,
  status: true
});
export type InsertMenteeRequest = z.infer<typeof insertMenteeRequestSchema>;
export type MenteeRequest = typeof menteeRequests.$inferSelect;

export const mentorAssignments = pgTable("mentor_assignments", {
  id: serial("id").primaryKey(),
  menteeRequestId: integer("mentee_request_id").notNull(),
  mentorUserId: varchar("mentor_user_id").notNull(),
  menteeUserId: varchar("mentee_user_id").notNull(),
  territoryId: integer("territory_id").notNull(),
  status: text("status").default("ACTIVE").notNull(),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  endedAt: timestamp("ended_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertMentorAssignmentSchema = createInsertSchema(mentorAssignments).omit({ 
  id: true, 
  createdAt: true,
  startedAt: true,
  endedAt: true,
  status: true
});
export type InsertMentorAssignment = z.infer<typeof insertMentorAssignmentSchema>;
export type MentorAssignment = typeof mentorAssignments.$inferSelect;

export const messageThreads = pgTable("message_threads", {
  id: serial("id").primaryKey(),
  assignmentId: integer("assignment_id").notNull(),
  mentorUserId: varchar("mentor_user_id").notNull(),
  menteeUserId: varchar("mentee_user_id").notNull(),
  territoryId: integer("territory_id").notNull(),
  isLocked: boolean("is_locked").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  lastMessageAt: timestamp("last_message_at").defaultNow().notNull(),
});

export const insertMessageThreadSchema = createInsertSchema(messageThreads).omit({ 
  id: true, 
  createdAt: true,
  lastMessageAt: true,
  isLocked: true
});
export type InsertMessageThread = z.infer<typeof insertMessageThreadSchema>;
export type MessageThread = typeof messageThreads.$inferSelect;

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  threadId: integer("thread_id").notNull(),
  senderUserId: varchar("sender_user_id").notNull(),
  body: text("body").notNull(),
  moderationFlags: jsonb("moderation_flags"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertMessageSchema = createInsertSchema(messages).omit({ 
  id: true, 
  createdAt: true,
  moderationFlags: true
});
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

export const moderationEvents = pgTable("moderation_events", {
  id: serial("id").primaryKey(),
  threadId: integer("thread_id"),
  messageId: integer("message_id"),
  actorUserId: varchar("actor_user_id"),
  eventType: text("event_type").notNull(),
  details: jsonb("details"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertModerationEventSchema = createInsertSchema(moderationEvents).omit({ 
  id: true, 
  createdAt: true
});
export type InsertModerationEvent = z.infer<typeof insertModerationEventSchema>;
export type ModerationEvent = typeof moderationEvents.$inferSelect;

// Trail Progress - per user advancement tracking
export const trailProgress = pgTable("trail_progress", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  mapKey: text("map_key").notNull(), // frontiersman, buckskin, wilderness
  completedSubItems: jsonb("completed_sub_items").notNull().default([]),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertTrailProgressSchema = createInsertSchema(trailProgress).omit({ 
  id: true, 
  updatedAt: true
});
export type InsertTrailProgress = z.infer<typeof insertTrailProgressSchema>;
export type TrailProgress = typeof trailProgress.$inferSelect;

// Skill Web Progress - global requirement completion tracking (for skill web feature)
export const skillWebProgress = pgTable("skill_web_progress", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().unique(),
  completedRequirementIds: text("completed_requirement_ids").array().notNull().default([]),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSkillWebProgressSchema = createInsertSchema(skillWebProgress).omit({ 
  id: true, 
  updatedAt: true
});
export type InsertSkillWebProgress = z.infer<typeof insertSkillWebProgressSchema>;
export type SkillWebProgress = typeof skillWebProgress.$inferSelect;

// Skill Trail Progress - per user skill trail tracking (tribesman, rifleman, etc.)
export const skillProgress = pgTable("skill_progress", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  trailKey: text("trail_key").notNull(), // tribesman-trail, rifleman-trail, etc.
  itemStatuses: jsonb("item_statuses").notNull().default({}), // { "item-id": "completed" | "in-progress" }
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSkillProgressSchema = createInsertSchema(skillProgress).omit({ 
  id: true, 
  updatedAt: true
});
export type InsertSkillProgress = z.infer<typeof insertSkillProgressSchema>;
export type SkillProgress = typeof skillProgress.$inferSelect;

export const libraryDocuments = pgTable("library_documents", {
  id: serial("id").primaryKey(),
  docKey: text("doc_key").notNull().unique(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  filename: text("filename").notNull(),
  sourceUrl: text("source_url"),
  localPath: text("local_path"),
  accessLevel: text("access_level").notNull().default("public"),
  isLocal: boolean("is_local").notNull().default(false),
  isBroken: boolean("is_broken").notNull().default(false),
  lastError: text("last_error"),
  fileSize: integer("file_size"),
  syncedAt: timestamp("synced_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertLibraryDocumentSchema = createInsertSchema(libraryDocuments).omit({ 
  id: true, 
  createdAt: true,
  updatedAt: true
});
export type InsertLibraryDocument = z.infer<typeof insertLibraryDocumentSchema>;
export type LibraryDocument = typeof libraryDocuments.$inferSelect;

// AI Chat Conversations (for OpenAI integration)
export const aiConversations = pgTable("ai_conversations", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAiConversationSchema = createInsertSchema(aiConversations).omit({
  id: true,
  createdAt: true,
});
export type InsertAiConversation = z.infer<typeof insertAiConversationSchema>;
export type AiConversation = typeof aiConversations.$inferSelect;

// AI Chat Messages (for OpenAI integration)
export const aiMessages = pgTable("ai_messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull().references(() => aiConversations.id, { onDelete: "cascade" }),
  role: text("role").notNull(), // 'user' | 'assistant'
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAiMessageSchema = createInsertSchema(aiMessages).omit({
  id: true,
  createdAt: true,
});
export type InsertAiMessage = z.infer<typeof insertAiMessageSchema>;
export type AiMessage = typeof aiMessages.$inferSelect;

// Export aliases for compatibility with chat integration
export { aiConversations as conversations };
export { aiMessages as chatMessages };

// Map Guide learning system
export const mapGuideKnowledge = pgTable("map_guide_knowledge", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  category: text("category"),
  helpfulCount: integer("helpful_count").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertMapGuideKnowledgeSchema = createInsertSchema(mapGuideKnowledge).omit({
  id: true,
  createdAt: true,
  helpfulCount: true,
});
export type InsertMapGuideKnowledge = z.infer<typeof insertMapGuideKnowledgeSchema>;
export type MapGuideKnowledge = typeof mapGuideKnowledge.$inferSelect;
