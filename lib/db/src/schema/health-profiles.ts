import { pgTable, text, integer, boolean, real, timestamp, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const healthProfilesTable = pgTable("health_profiles", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull().unique(),
  age: integer("age").notNull(),
  height: real("height"),
  weight: real("weight"),
  isPostpartum: boolean("is_postpartum").default(false),
  monthsPostpartum: integer("months_postpartum"),
  hasHpvHistory: boolean("has_hpv_history").default(false),
  lastPapSmear: text("last_pap_smear"),
  medicalHistory: text("medical_history").array().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertHealthProfileSchema = createInsertSchema(healthProfilesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertHealthProfile = z.infer<typeof insertHealthProfileSchema>;
export type HealthProfile = typeof healthProfilesTable.$inferSelect;
