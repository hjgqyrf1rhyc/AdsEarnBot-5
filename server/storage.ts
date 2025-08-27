import { 
  type User, 
  type InsertUser, 
  type AdUser, 
  type InsertAdUser,
  type WithdrawalRequest,
  type InsertWithdrawalRequest,
  adUsers,
  withdrawalRequests,
  users
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

// Interface for storage operations
export interface IStorage {
  // Original user methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Ad reward system methods
  getAdUser(id: string): Promise<AdUser | undefined>;
  getAdUserByTelegramId(telegramId: string): Promise<AdUser | undefined>;
  getAllAdUsers(): Promise<AdUser[]>;
  createAdUser(user: InsertAdUser): Promise<AdUser>;
  updateAdUser(id: string, updates: Partial<AdUser>): Promise<AdUser>;
  
  // Withdrawal methods
  createWithdrawalRequest(request: InsertWithdrawalRequest): Promise<WithdrawalRequest>;
  getWithdrawalRequests(userId: string): Promise<WithdrawalRequest[]>;
}

export class DatabaseStorage implements IStorage {
  // Original user methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Ad reward system methods
  async getAdUser(id: string): Promise<AdUser | undefined> {
    const [user] = await db.select().from(adUsers).where(eq(adUsers.id, id));
    return user || undefined;
  }

  async getAdUserByTelegramId(telegramId: string): Promise<AdUser | undefined> {
    const [user] = await db.select().from(adUsers).where(eq(adUsers.telegramId, telegramId));
    return user || undefined;
  }

  async getAllAdUsers(): Promise<AdUser[]> {
    const users = await db.select().from(adUsers);
    return users;
  }

  async createAdUser(insertAdUser: InsertAdUser): Promise<AdUser> {
    console.log('💾 Database: Creating new AdUser with data:', insertAdUser);
    const [user] = await db
      .insert(adUsers)
      .values(insertAdUser)
      .returning();
    console.log('💾 Database: Created user with ID:', user.id);
    console.log('💾 Database: User balance:', user.balance);
    console.log('💾 Database: User earnedDollars:', user.earnedDollars);
    return user;
  }

  async updateAdUser(id: string, updates: Partial<AdUser>): Promise<AdUser> {
    const [user] = await db
      .update(adUsers)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(adUsers.id, id))
      .returning();
    return user;
  }

  // Withdrawal methods
  async createWithdrawalRequest(insertRequest: InsertWithdrawalRequest): Promise<WithdrawalRequest> {
    const [request] = await db
      .insert(withdrawalRequests)
      .values(insertRequest)
      .returning();
    return request;
  }

  async getWithdrawalRequests(userId: string): Promise<WithdrawalRequest[]> {
    return await db
      .select()
      .from(withdrawalRequests)
      .where(eq(withdrawalRequests.userId, userId));
  }
}

// Memory storage fallback for development
export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private adUsers: Map<string, AdUser>;
  private withdrawals: Map<string, WithdrawalRequest>;

  constructor() {
    this.users = new Map();
    this.adUsers = new Map();
    this.withdrawals = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAdUser(id: string): Promise<AdUser | undefined> {
    return this.adUsers.get(id);
  }

  async getAdUserByTelegramId(telegramId: string): Promise<AdUser | undefined> {
    return Array.from(this.adUsers.values()).find(
      (user) => user.telegramId === telegramId,
    );
  }

  async getAllAdUsers(): Promise<AdUser[]> {
    return Array.from(this.adUsers.values());
  }

  async createAdUser(insertAdUser: InsertAdUser): Promise<AdUser> {
    const id = randomUUID();
    const user: AdUser = {
      // Always start with fresh default values for new users  
      username: insertAdUser.username || null,
      telegramId: insertAdUser.telegramId || null,
      referredBy: insertAdUser.referredBy || null,
      watchedAdsCount: 0,
      earnedDollars: 0,
      balance: 0,
      consecutiveDays: 0,
      lastLoginDate: "",
      lastBonusClaimDate: "",
      achievements: [],
      referralCount: 0,
      referralEarnings: 0,
      levelReferrals: { level1: 0, level2: 0, level3: 0, level4: 0 },
      levelEarnings: { level1: 0, level2: 0, level3: 0, level4: 0 },
      totalTasksCompleted: 0,
      claimedTasks: {},
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    console.log('🆕 Creating new AdUser with ID:', id);
    console.log('🆕 User balance:', user.balance);
    console.log('🆕 User earnedDollars:', user.earnedDollars);
    console.log('🆕 User referralEarnings:', user.referralEarnings);
    
    this.adUsers.set(id, user);
    return user;
  }

  async updateAdUser(id: string, updates: Partial<AdUser>): Promise<AdUser> {
    const existingUser = this.adUsers.get(id);
    if (!existingUser) {
      throw new Error(`Ad user with id ${id} not found`);
    }
    const updatedUser: AdUser = {
      ...existingUser,
      ...updates,
      updatedAt: new Date(),
    };
    this.adUsers.set(id, updatedUser);
    return updatedUser;
  }

  async createWithdrawalRequest(insertRequest: InsertWithdrawalRequest): Promise<WithdrawalRequest> {
    const id = randomUUID();
    const request: WithdrawalRequest = {
      status: "pending",
      ...insertRequest,
      id,
      createdAt: new Date(),
      processedAt: null,
    };
    this.withdrawals.set(id, request);
    return request;
  }

  async getWithdrawalRequests(userId: string): Promise<WithdrawalRequest[]> {
    return Array.from(this.withdrawals.values()).filter(
      (request) => request.userId === userId,
    );
  }
}

export const storage = new DatabaseStorage();
