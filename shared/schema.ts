import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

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
