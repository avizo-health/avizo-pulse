import { pgTable, text, serial, integer, boolean, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name"),
  email: text("email"),
  created_at: timestamp("created_at").defaultNow(),
});

export const readings = pgTable("readings", {
  id: serial("id").primaryKey(),
  user_id: integer("user_id").references(() => users.id),
  glucose: real("glucose"),
  heart_rate: integer("heart_rate"),
  oxygen: integer("oxygen"),
  temperature: real("temperature"),
  systolic: integer("systolic"),
  diastolic: integer("diastolic"),
  movement: text("movement"),
  timestamp: timestamp("timestamp").defaultNow(),
  // Accelerometer data
  accel_x: real("accel_x"),
  accel_y: real("accel_y"),
  accel_z: real("accel_z"),
  // Gyroscope data
  gyro_x: real("gyro_x"),
  gyro_y: real("gyro_y"),
  gyro_z: real("gyro_z"),
  // User data
  user_height: integer("user_height"),
  // Body position
  body_position: text("body_position"),
  // Fall detection data
  fall_detected: boolean("fall_detected").default(false),
  fall_timestamp: timestamp("fall_timestamp"),
  immobility_time: integer("immobility_time"),
});

export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  user_id: integer("user_id").references(() => users.id),
  parameter: text("parameter").notNull(),
  value: real("value").notNull(),
  status: text("status").notNull(), // 'low', 'high', 'normal'
  is_read: boolean("is_read").default(false),
  created_at: timestamp("created_at").defaultNow(),
});

export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  user_id: integer("user_id").references(() => users.id),
  glucose_low: real("glucose_low").default(70),
  glucose_high: real("glucose_high").default(180),
  heart_rate_low: integer("heart_rate_low").default(60),
  heart_rate_high: integer("heart_rate_high").default(100),
  oxygen_low: integer("oxygen_low").default(95),
  temperature_low: real("temperature_low").default(36),
  temperature_high: real("temperature_high").default(37.5),
  systolic_low: integer("systolic_low").default(90),
  systolic_high: integer("systolic_high").default(140),
  diastolic_low: integer("diastolic_low").default(60),
  diastolic_high: integer("diastolic_high").default(90),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  name: true,
  email: true,
});

export const insertReadingSchema = createInsertSchema(readings).omit({
  id: true,
});

export const insertAlertSchema = createInsertSchema(alerts).omit({
  id: true,
  created_at: true,
});

export const insertSettingsSchema = createInsertSchema(settings).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertReading = z.infer<typeof insertReadingSchema>;
export type Reading = typeof readings.$inferSelect;

export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type Alert = typeof alerts.$inferSelect;

export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settings.$inferSelect;

export type HealthParameter = {
  id: string;
  name: string;
  value: number | null;
  unit: string;
  status: "normal" | "alert" | "critical";
  min: number;
  max: number;
  history: { value: number; timestamp: Date }[];
};

export type ConnectionStatus = {
  status: "connected" | "disconnected" | "scanning";
  message: string;
  icon: string;
};
