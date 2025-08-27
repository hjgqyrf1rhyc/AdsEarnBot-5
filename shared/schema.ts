import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Ad Reward System User Table
export const adUsers = pgTable("ad_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  telegramId: text("telegram_id").unique(),
  username: text("username"),
  referredBy: text("referred_by"), // Telegram ID of the user who referred this user
  watchedAdsCount: integer("watched_ads_count").default(0).notNull(),
  earnedDollars: real("earned_dollars").default(0).notNull(), 
  balance: real("balance").default(0).notNull(),
  consecutiveDays: integer("consecutive_days").default(0).notNull(),
  lastLoginDate: text("last_login_date").default("").notNull(),
  lastBonusClaimDate: text("last_bonus_claim_date").default("").notNull(),
  achievements: jsonb("achievements").default([]).notNull(),
  referralCount: integer("referral_count").default(0).notNull(),
  referralEarnings: real("referral_earnings").default(0).notNull(),
  levelReferrals: jsonb("level_referrals").default({
    level1: 0,
    level2: 0,
    level3: 0,
    level4: 0
  }).notNull(),
  levelEarnings: jsonb("level_earnings").default({
    level1: 0,
    level2: 0,
    level3: 0,
    level4: 0
  }).notNull(),
  totalTasksCompleted: integer("total_tasks_completed").default(0).notNull(),
  claimedTasks: jsonb("claimed_tasks").default({}).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Withdrawal Requests Table
export const withdrawalRequests = pgTable("withdrawal_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => adUsers.id),
  amount: real("amount").notNull(),
  paymentMethod: text("payment_method").notNull(),
  paymentDetails: text("payment_details").notNull(),
  status: text("status").default("pending").notNull(), // pending, approved, rejected
  createdAt: timestamp("created_at").defaultNow().notNull(),
  processedAt: timestamp("processed_at"),
});

// Original users table (keeping for compatibility)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// Zod Schemas
export const insertAdUserSchema = createInsertSchema(adUsers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWithdrawalRequestSchema = createInsertSchema(withdrawalRequests).omit({
  id: true,
  createdAt: true,
  processedAt: true,
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

// Types
export type AdUser = typeof adUsers.$inferSelect;
export type InsertAdUser = z.infer<typeof insertAdUserSchema>;
export type WithdrawalRequest = typeof withdrawalRequests.$inferSelect;
export type InsertWithdrawalRequest = z.infer<typeof insertWithdrawalRequestSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
