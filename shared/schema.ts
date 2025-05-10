import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Computer model
export const computers = pgTable("computers", {
  id: serial("id").primaryKey(),
  computerId: text("computer_id").notNull().unique(), // PC-001, PC-002, etc.
  isAvailable: boolean("is_available").notNull().default(true),
  status: text("status").notNull().default("operativo"), // "operativo", "reparacion", "fuera_servicio"
});

export const insertComputerSchema = createInsertSchema(computers).pick({
  computerId: true,
  isAvailable: true,
  status: true,
});

// Transaction history model
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  computerId: text("computer_id").notNull(), // PC-001, PC-002, etc.
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  action: text("action").notNull(), // "check-out" or "check-in"
  status: text("status").notNull(), // "available" or "in-use"
});

export const insertTransactionSchema = createInsertSchema(transactions).pick({
  computerId: true,
  action: true,
  status: true,
});

export type InsertComputer = z.infer<typeof insertComputerSchema>;
export type Computer = typeof computers.$inferSelect;

export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactions.$inferSelect;

// Users table is kept as required by the template
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
