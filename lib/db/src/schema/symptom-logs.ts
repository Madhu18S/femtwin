import { pgTable, text, jsonb, timestamp, serial, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const symptomLogsTable = pgTable("symptom_logs", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  symptoms: text("symptoms").array().notNull().default([]),
  additionalNotes: text("additional_notes"),
  thyroidRisk: real("thyroid_risk"),
  ironDeficiencyRisk: real("iron_deficiency_risk"),
  pcosRisk: real("pcos_risk"),
  postpartumDepressionRisk: real("postpartum_depression_risk"),
  hormonalImbalanceRisk: real("hormonal_imbalance_risk"),
  organStatuses: jsonb("organ_statuses"),
  recommendations: text("recommendations").array().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSymptomLogSchema = createInsertSchema(symptomLogsTable).omit({
  id: true,
  createdAt: true,
});

export type InsertSymptomLog = z.infer<typeof insertSymptomLogSchema>;
export type SymptomLog = typeof symptomLogsTable.$inferSelect;
