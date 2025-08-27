import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { TelegramAuthValidator } from "./telegram-auth";
import { insertAdUserSchema, type AdUser } from "@shared/schema";
import { telegramBot } from './telegram-bot';

// Commission rates for each referral level
const COMMISSION_RATES = {
  level1: 0.10, // 10%
  level2: 0.05, // 5%
  level3: 0.02, // 2%
  level4: 0.01  // 1%
};

// Function to process referral commissions
async function processReferralCommissions(user: AdUser, earningsIncrease: number) {
  if (!user.referredBy) return;

  try {
    // Level 1 referrer
    const level1Referrer = await storage.getAdUserByTelegramId(user.referredBy);
    if (level1Referrer) {
      const level1Commission = earningsIncrease * COMMISSION_RATES.level1;
      const currentLevel1Earnings = (level1Referrer.levelEarnings as any)?.level1 || 0;
      
      await storage.updateAdUser(level1Referrer.id, {
        referralEarnings: level1Referrer.referralEarnings + level1Commission,
        earnedDollars: level1Referrer.earnedDollars + level1Commission,
        balance: level1Referrer.balance + level1Commission,
        levelEarnings: {
          ...(level1Referrer.levelEarnings as any) || { level1: 0, level2: 0, level3: 0, level4: 0 },
          level1: currentLevel1Earnings + level1Commission
        }
      });

      // Level 2 referrer
      if (level1Referrer.referredBy) {
        const level2Referrer = await storage.getAdUserByTelegramId(level1Referrer.referredBy);
        if (level2Referrer) {
          const level2Commission = earningsIncrease * COMMISSION_RATES.level2;
          const currentLevel2Earnings = (level2Referrer.levelEarnings as any)?.level2 || 0;
          
          await storage.updateAdUser(level2Referrer.id, {
            referralEarnings: level2Referrer.referralEarnings + level2Commission,
            earnedDollars: level2Referrer.earnedDollars + level2Commission,
            balance: level2Referrer.balance + level2Commission,
            levelEarnings: {
              ...(level2Referrer.levelEarnings as any) || { level1: 0, level2: 0, level3: 0, level4: 0 },
              level2: currentLevel2Earnings + level2Commission
            }
          });

          // Level 3 referrer
          if (level2Referrer.referredBy) {
            const level3Referrer = await storage.getAdUserByTelegramId(level2Referrer.referredBy);
            if (level3Referrer) {
              const level3Commission = earningsIncrease * COMMISSION_RATES.level3;
              const currentLevel3Earnings = (level3Referrer.levelEarnings as any)?.level3 || 0;
              
              await storage.updateAdUser(level3Referrer.id, {
                referralEarnings: level3Referrer.referralEarnings + level3Commission,
                earnedDollars: level3Referrer.earnedDollars + level3Commission,
                balance: level3Referrer.balance + level3Commission,
                levelEarnings: {
                  ...(level3Referrer.levelEarnings as any) || { level1: 0, level2: 0, level3: 0, level4: 0 },
                  level3: currentLevel3Earnings + level3Commission
                }
              });

              // Level 4 referrer
              if (level3Referrer.referredBy) {
                const level4Referrer = await storage.getAdUserByTelegramId(level3Referrer.referredBy);
                if (level4Referrer) {
                  const level4Commission = earningsIncrease * COMMISSION_RATES.level4;
                  const currentLevel4Earnings = (level4Referrer.levelEarnings as any)?.level4 || 0;
                  
                  await storage.updateAdUser(level4Referrer.id, {
                    referralEarnings: level4Referrer.referralEarnings + level4Commission,
                    earnedDollars: level4Referrer.earnedDollars + level4Commission,
                    balance: level4Referrer.balance + level4Commission,
                    levelEarnings: {
                      ...(level4Referrer.levelEarnings as any) || { level1: 0, level2: 0, level3: 0, level4: 0 },
                      level4: currentLevel4Earnings + level4Commission
                    }
                  });
                }
              }
            }
          }
        }
      }
    }
  } catch (error) {
    console.error('Error processing referral commissions:', error);
  }
}

// Extend Express Session
declare module "express-session" {
  interface SessionData {
    userId?: string;
    telegramId?: string;
    username?: string;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Telegram Authentication Routes
  app.post("/api/auth/telegram", async (req, res) => {
    try {
      const { initData } = req.body;
      
      if (!initData) {
        return res.status(400).json({ error: "Missing initData" });
      }

      // Validate Telegram Web App data
      const validation = TelegramAuthValidator.validateInitData(initData);
      
      if (!validation.isValid) {
        return res.status(401).json({ error: "Invalid Telegram authentication" });
      }

      if (!validation.user) {
        return res.status(401).json({ error: "No user data provided" });
      }

      const telegramUser = validation.user;
      const telegramId = telegramUser.id.toString();

      // Extract referral code from initData if present
      let referrerTelegramId = null;
      try {
        const urlParams = new URLSearchParams(initData);
        const startParam = urlParams.get('start_param');
        if (startParam && startParam.startsWith('ref_')) {
          referrerTelegramId = startParam.replace('ref_', '');
        }
      } catch (error) {
        console.log('No referral parameter found');
      }

      // Check if user already exists
      let adUser = await storage.getAdUserByTelegramId(telegramId);
      
      if (!adUser) {
        // Create new user
        const newUserData = {
          telegramId,
          username: telegramUser.username || null,
          referredBy: referrerTelegramId,
        };
        
        // Validate with schema
        const validatedData = insertAdUserSchema.parse(newUserData);
        console.log('🆕 Creating new user with data:', validatedData);
        adUser = await storage.createAdUser(validatedData);
        console.log('✅ New user created in database:', adUser.id);

        // Handle referral if present
        if (referrerTelegramId && referrerTelegramId !== telegramId) {
          try {
            const referrer = await storage.getAdUserByTelegramId(referrerTelegramId);
            if (referrer) {
              // Update referrer's referral count
              const currentLevelReferrals = referrer.levelReferrals as any || { level1: 0, level2: 0, level3: 0, level4: 0 };
              await storage.updateAdUser(referrer.id, {
                referralCount: referrer.referralCount + 1,
                levelReferrals: {
                  ...currentLevelReferrals,
                  level1: (currentLevelReferrals.level1 || 0) + 1
                }
              });
            }
          } catch (error) {
            console.error('Error processing referral:', error);
          }
        }
      } else {
        // Update existing user with latest Telegram info
        adUser = await storage.updateAdUser(adUser.id, {
          username: telegramUser.username || adUser.username,
          lastLoginDate: new Date().toDateString(),
        });
      }

      // Set session
      req.session.userId = adUser.id;
      req.session.telegramId = telegramId;
      req.session.username = telegramUser.username;

      // Return user data
      res.json({
        success: true,
        user: {
          id: adUser.id,
          telegramId: adUser.telegramId,
          username: adUser.username,
          telegramUser: telegramUser,
        }
      });
    } catch (error) {
      console.error("Telegram auth error:", error);
      res.status(500).json({ error: "Authentication failed" });
    }
  });

  // Get current user
  app.get("/api/auth/me", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getAdUser(req.session.userId);
      if (!user) {
        // Clear invalid session
        req.session.destroy(() => {});
        return res.status(401).json({ error: "User not found" });
      }

      console.log('📋 Returning user data for session:', req.session.userId);
      console.log('📋 User balance:', user.balance);
      console.log('📋 User earnedDollars:', user.earnedDollars);
      console.log('📋 User referralEarnings:', user.referralEarnings);

      res.json({
        user: {
          id: user.id,
          telegramId: user.telegramId,
          username: user.username,
          watchedAdsCount: user.watchedAdsCount,
          earnedDollars: user.earnedDollars,
          balance: user.balance,
          consecutiveDays: user.consecutiveDays,
          lastLoginDate: user.lastLoginDate,
          lastBonusClaimDate: user.lastBonusClaimDate,
          achievements: user.achievements,
          referralCount: user.referralCount,
          referralEarnings: user.referralEarnings,
          levelReferrals: user.levelReferrals,
          levelEarnings: user.levelEarnings,
          totalTasksCompleted: user.totalTasksCompleted,
          claimedTasks: user.claimedTasks,
        }
      });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ error: "Failed to get user data" });
    }
  });

  // Update user data
  app.put("/api/auth/user", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const updates = req.body;
      delete updates.id; // Don't allow ID changes
      delete updates.telegramId; // Don't allow telegramId changes
      delete updates.createdAt; // Don't allow createdAt changes

      // Get current user data to calculate commission difference
      const currentUser = await storage.getAdUser(req.session.userId);
      if (!currentUser) {
        return res.status(404).json({ error: "User not found" });
      }

      const updatedUser = await storage.updateAdUser(req.session.userId, updates);

      // Calculate referral commissions if earnings increased
      if (updates.earnedDollars && updates.earnedDollars > currentUser.earnedDollars) {
        const earningsIncrease = updates.earnedDollars - currentUser.earnedDollars;
        await processReferralCommissions(updatedUser, earningsIncrease);
      }
      
      res.json({
        user: {
          id: updatedUser.id,
          telegramId: updatedUser.telegramId,
          username: updatedUser.username,
          watchedAdsCount: updatedUser.watchedAdsCount,
          earnedDollars: updatedUser.earnedDollars,
          balance: updatedUser.balance,
          consecutiveDays: updatedUser.consecutiveDays,
          lastLoginDate: updatedUser.lastLoginDate,
          lastBonusClaimDate: updatedUser.lastBonusClaimDate,
          achievements: updatedUser.achievements,
          referralCount: updatedUser.referralCount,
          referralEarnings: updatedUser.referralEarnings,
          levelReferrals: updatedUser.levelReferrals,
          levelEarnings: updatedUser.levelEarnings,
          totalTasksCompleted: updatedUser.totalTasksCompleted,
          claimedTasks: updatedUser.claimedTasks,
        }
      });
    } catch (error) {
      console.error("Update user error:", error);
      res.status(500).json({ error: "Failed to update user data" });
    }
  });

  // Debug endpoint to check user session
  app.get("/api/debug/session", async (req, res) => {
    try {
      res.json({
        sessionId: req.sessionID,
        userId: req.session.userId,
        telegramId: req.session.telegramId,
        username: req.session.username,
        hasSession: !!req.session.userId
      });
    } catch (error) {
      console.error("Debug session error:", error);
      res.status(500).json({ error: "Failed to get session info" });
    }
  });

  // Logout route
  app.post("/api/auth/logout", async (req, res) => {
    try {
      req.session.destroy((err) => {
        if (err) {
          console.error("Session destroy error:", err);
          return res.status(500).json({ error: "Failed to logout" });
        }
        res.clearCookie('sessionId');
        res.clearCookie('connect.sid');
        res.json({ success: true, message: "Logged out successfully" });
      });
    } catch (error) {
      console.error("Logout error:", error);
      res.status(500).json({ error: "Failed to logout" });
    }
  });

  // Telegram Bot webhook
  app.post("/api/telegram/webhook", async (req, res) => {
    try {
      console.log('📨 Telegram webhook received');
      const result = await telegramBot.handleWebhook(req.body);
      res.json(result);
    } catch (error) {
      console.error("❌ Telegram webhook error:", error);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  });

  // Initialize bot (get info and set webhook)
  app.post("/api/telegram/init", async (req, res) => {
    try {
      const botInfo = await telegramBot.getBotInfo();
      
      // Get webhook URL from request body or environment
      let webhookUrl = req.body.webhookUrl;
      
      if (!webhookUrl) {
        // Auto-detect webhook URL from request headers
        const host = req.get('host') || req.get('x-forwarded-host');
        const protocol = req.get('x-forwarded-proto') || 'https';
        
        // Skip localhost/development URLs for webhook (they don't work with Telegram)
        const isLocalDevelopment = host && (host.includes('localhost') || host.includes('127.0.0.1') || host.includes('.repl.co'));
        if (host && !isLocalDevelopment) {
          webhookUrl = `${protocol}://${host}/api/telegram/webhook`;
        } else {
          // Skip webhook setup in development/local environment
          if (process.env.NODE_ENV === 'development') {
            webhookUrl = null;
          } else {
            // Fallback for common deployment platforms (production only)
            webhookUrl = process.env.WEBHOOK_URL || 
                        process.env.APP_URL && `${process.env.APP_URL}/api/telegram/webhook` ||
                        process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}/api/telegram/webhook` ||
                        process.env.RAILWAY_PUBLIC_DOMAIN && `https://${process.env.RAILWAY_PUBLIC_DOMAIN}/api/telegram/webhook` ||
                        process.env.RENDER_EXTERNAL_URL && `${process.env.RENDER_EXTERNAL_URL}/api/telegram/webhook` ||
                        (process.env.REPL_SLUG && process.env.REPL_OWNER) && `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co/api/telegram/webhook` ||
                        null;
          }
        }
      }
      
      if (!webhookUrl) {
        return res.json({
          success: false,
          botInfo,
          webhook: { ok: false, error: 'No valid webhook URL found. Set APP_URL environment variable or deploy to production.' },
          note: 'Webhook setup skipped - requires production deployment or APP_URL environment variable'
        });
      }
      
      console.log('🌐 Setting webhook URL:', webhookUrl);
      const webhookResult = await telegramBot.setWebhook(webhookUrl);
      
      res.json({
        success: true,
        botInfo,
        webhook: webhookResult,
        webhookUrl
      });
    } catch (error) {
      console.error("❌ Telegram init error:", error);
      res.status(500).json({ error: "Failed to initialize bot" });
    }
  });

  // Simple test endpoint
  app.get("/api/test", (req, res) => {
    res.json({ message: "API working!", timestamp: new Date().toISOString() });
  });

  // Deployment status check endpoint
  app.get("/api/status", async (req, res) => {
    try {
      const checks = {
        api: true,
        database: false,
        telegram_bot: false,
        webhook: false,
        environment: {
          NODE_ENV: process.env.NODE_ENV,
          APP_URL: process.env.APP_URL || process.env.WEBAPP_URL,
          TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN ? '✅ Set' : '❌ Missing',
          DATABASE_URL: process.env.DATABASE_URL ? '✅ Set' : '❌ Missing'
        }
      };

      // Test database connection
      try {
        await storage.getAllAdUsers();
        checks.database = true;
      } catch (error) {
        console.error('Database check failed:', error);
      }

      // Test Telegram bot
      try {
        const botInfo = await telegramBot.getBotInfo();
        checks.telegram_bot = botInfo?.username ? true : false;
      } catch (error) {
        console.error('Bot check failed:', error);
      }

      // Check webhook status
      try {
        if (process.env.TELEGRAM_BOT_TOKEN) {
          const webhookResponse = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/getWebhookInfo`);
          const webhookInfo = await webhookResponse.json();
          checks.webhook = webhookInfo.result?.url ? true : false;
        }
      } catch (error) {
        console.error('Webhook check failed:', error);
      }

      const allChecksPass = checks.api && checks.database && checks.telegram_bot;
      
      res.json({
        status: allChecksPass ? 'healthy' : 'issues_detected',
        checks,
        deployment_ready: allChecksPass,
        recommendations: allChecksPass ? 
          ['🎉 All systems operational! Your bot is ready to use.'] :
          [
            !checks.database ? '🔧 Run database setup: npm run db:push' : null,
            !checks.telegram_bot ? '🤖 Check TELEGRAM_BOT_TOKEN environment variable' : null,
            !checks.webhook ? '📡 Initialize webhook: POST /api/telegram/init' : null
          ].filter(Boolean)
      });
    } catch (error) {
      res.status(500).json({ 
        status: 'error', 
        error: error instanceof Error ? error.message : String(error) 
      });
    }
  });

  // Test Telegram bot welcome message
  app.post("/api/test/telegram-welcome", async (req, res) => {
    try {
      // Simulate a /start command from test user
      const testUpdate = {
        message: {
          from: {
            id: 123456789,
            first_name: "Test User",
            username: "testuser"
          },
          text: "/start",
          chat: {
            id: 123456789
          }
        }
      };
      
      console.log('🧪 Testing Telegram welcome message...');
      const result = await telegramBot.handleWebhook(testUpdate);
      
      res.json({
        success: true,
        message: "Welcome message test completed",
        result: result
      });
    } catch (error) {
      console.error("❌ Test welcome message error:", error);
      res.status(500).json({ error: "Failed to test welcome message" });
    }
  });

  // Debug endpoint to create test users for referral testing
  app.post("/api/debug/create-test-users", async (req, res) => {
    try {
      // Create referrer user
      const referrer = await storage.createAdUser({
        telegramId: "111111",
        username: "referrer_user",
      });

      // Create referred user with referrer ID
      const referred = await storage.createAdUser({
        telegramId: "222222", 
        username: "referred_user",
        referredBy: "111111",
      });

      // Update referrer's count manually to test
      const currentLevelReferrals = referrer.levelReferrals as any || { level1: 0, level2: 0, level3: 0, level4: 0 };
      const updatedReferrer = await storage.updateAdUser(referrer.id, {
        referralCount: referrer.referralCount + 1,
        levelReferrals: {
          ...currentLevelReferrals,
          level1: (currentLevelReferrals.level1 || 0) + 1
        }
      });

      res.json({
        success: true,
        referrer: updatedReferrer,
        referred: referred
      });
    } catch (error) {
      console.error("Create test users error:", error);
      res.status(500).json({ error: "Failed to create test users" });
    }
  });

  // Debug endpoint to see referral relationships
  app.get("/api/debug/referrals", async (req, res) => {
    try {
      const allUsers = await storage.getAllAdUsers();
      const referralInfo = allUsers.map(user => ({
        id: user.id,
        username: user.username,
        telegramId: user.telegramId,
        referredBy: user.referredBy,
        referralCount: user.referralCount,
        referralEarnings: user.referralEarnings,
        levelReferrals: user.levelReferrals,
        levelEarnings: user.levelEarnings,
        earnedDollars: user.earnedDollars,
        balance: user.balance
      }));
      
      res.json({ 
        totalUsers: allUsers.length,
        users: referralInfo 
      });
    } catch (error) {
      console.error("Debug referrals error:", error);
      res.status(500).json({ error: "Failed to get referral info" });
    }
  });

  // Logout
  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        console.error("Logout error:", err);
        return res.status(500).json({ error: "Failed to logout" });
      }
      res.json({ success: true });
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
