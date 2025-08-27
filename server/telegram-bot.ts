import { storage } from './storage';
import { insertAdUserSchema } from '@shared/schema';

export class TelegramBot {
  private botToken: string;
  private botUsername: string = '';
  
  constructor() {
    this.botToken = process.env.TELEGRAM_BOT_TOKEN || '';
    if (!this.botToken) {
      throw new Error('TELEGRAM_BOT_TOKEN is required');
    }
  }
  
  // Set bot webhook
  async setWebhook(webhookUrl: string) {
    try {
      const response = await fetch(`https://api.telegram.org/bot${this.botToken}/setWebhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: webhookUrl,
        }),
      });
      
      const result = await response.json();
      console.log('🤖 Webhook set result:', result);
      return result;
    } catch (error) {
      console.error('❌ Failed to set webhook:', error);
    }
  }
  
  // Get bot info
  async getBotInfo() {
    try {
      const response = await fetch(`https://api.telegram.org/bot${this.botToken}/getMe`);
      const result = await response.json();
      
      if (result.ok) {
        this.botUsername = result.result.username;
        console.log('🤖 Bot info:', result.result);
        return result.result;
      }
    } catch (error) {
      console.error('❌ Failed to get bot info:', error);
    }
  }
  
  // Handle webhook updates from Telegram
  async handleWebhook(update: any) {
    try {
      console.log('🔄 Received Telegram update:', JSON.stringify(update, null, 2));
      
      if (update.message) {
        await this.handleMessage(update.message);
      }
      
      return { ok: true };
    } catch (error) {
      console.error('❌ Error handling webhook:', error);
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }
  
  // Handle incoming messages
  private async handleMessage(message: any) {
    const { from: user, text, chat } = message;
    
    if (!user || !text) return;
    
    console.log(`📩 Message from ${user.username || user.first_name}: ${text}`);
    
    // Handle /start command
    if (text.startsWith('/start')) {
      await this.handleStartCommand(user, text, chat.id);
    }
  }
  
  // Handle /start command with referral tracking
  private async handleStartCommand(user: any, text: string, chatId: number) {
    try {
      const telegramId = user.id.toString();
      console.log('🚀 Processing /start for user:', user.username || user.first_name, telegramId);
      
      // Extract referral code from start parameter
      let referrerTelegramId = null;
      const parts = text.split(' ');
      if (parts.length > 1) {
        const startParam = parts[1];
        if (startParam.startsWith('ref_')) {
          referrerTelegramId = startParam.replace('ref_', '');
          console.log('🎯 Referral detected! Referrer ID:', referrerTelegramId);
        }
      }
      
      // Check if user already exists
      let existingUser = await storage.getAdUserByTelegramId(telegramId);
      
      if (!existingUser) {
        // Create new user
        const newUserData = {
          telegramId,
          username: user.username || null,
          referredBy: referrerTelegramId,
        };
        
        console.log('👤 Creating new user:', newUserData);
        const validatedData = insertAdUserSchema.parse(newUserData);
        existingUser = await storage.createAdUser(validatedData);
        
        // Process referral if present
        if (referrerTelegramId && referrerTelegramId !== telegramId) {
          await this.processReferral(referrerTelegramId, telegramId);
        }
        
        // Send detailed welcome message for new users
        await this.sendMessage(chatId, `🎉 Welcome to Earn Ads Pro Bot!

💰 START EARNING NOW! Get $0.0069 per ad you watch!

📱 HOW TO USE THE APP (A-Z GUIDE):

🔸 STEP 1: Open the App
   • Click "💰 Open Earn Ads Pro" button below
   • The mini app will open inside Telegram

🔸 STEP 2: Dashboard Overview
   • View your balance & total earnings
   • See ads watched count
   • Check your referral earnings
   • Daily login bonus available

🔸 STEP 3: Watch Ads & Earn
   • Go to Dashboard tab
   • Click "Watch Ad" button
   • Wait for ad to complete
   • Get $0.0069 instantly added to balance

🔸 STEP 4: Complete Daily Tasks
   • Go to "Tasks" tab
   • Complete available tasks
   • Claim rewards for each task
   • Get bonus earnings

🔸 STEP 5: Invite Friends (EARN MORE!)
   • Go to "Referral" tab  
   • Copy your referral link
   • Share with friends
   • Earn 4-level commissions:
     Level 1: 10% | Level 2: 5% | Level 3: 2% | Level 4: 1%

🔸 STEP 6: Check Rankings
   • Go to "Leaderboard" tab
   • See top earners
   • Track your position

🔸 STEP 7: Withdraw Money
   • Minimum: $10 required
   • Methods: TRC20 USDT or Bkash
   • Click withdraw button when ready
   • Fill payment details & submit

💡 PRO TIPS:
✅ Login daily for bonus rewards
✅ Complete all daily tasks
✅ Share referral link to maximize earnings
✅ Watch ads regularly to build balance
✅ Check leaderboard for motivation

🚀 Ready to start your earning journey?`);

        // Send additional instructions
        await this.sendMessage(chatId, `📋 IMPORTANT INSTRUCTIONS:

🔹 Daily Login Bonus
   • Login every day for consecutive bonus
   • Bonus increases with consecutive days
   • Don't miss a day to keep streak alive

🔹 Ad Watching Rules
   • Each ad must be watched completely
   • Don't close ad before it finishes
   • Earnings credited instantly after completion

🔹 Referral System Details
   • Your friends earn when they watch ads
   • You get commission from their earnings
   • 4 levels deep - build your network!
   • Commission is lifetime earnings

🔹 Withdrawal Guidelines
   • Process time: 24-48 hours
   • Only request withdrawal after $10 balance
   • Double-check payment details before submitting
   • Contact support for any withdrawal issues

🔹 Account Safety
   • Don't share your account with others
   • Use only official bot link
   • Report any suspicious activity

🆘 NEED HELP?
Contact admin: @admin_username

Ready to start earning? Click the button below! 👇`);
        
      } else {
        console.log('👤 Existing user:', existingUser.username);
        
        // Send message for returning users
        await this.sendMessage(chatId, `Welcome back, ${user.first_name || user.username}! 👋

📊 YOUR CURRENT STATS:
💰 Balance: $${existingUser.balance.toFixed(4)}
📺 Ads watched: ${existingUser.watchedAdsCount}
👥 Total Referrals: ${existingUser.referralCount}
💸 Referral Earnings: $${existingUser.referralEarnings.toFixed(4)}

🎯 DAILY REMINDERS:
✅ Watch ads to increase your balance
✅ Complete daily tasks for bonus earnings
✅ Share your referral link with friends
✅ Check leaderboard for your ranking

${existingUser.balance >= 10 ? 
  '🎉 CONGRATULATIONS! You can now withdraw your earnings!' : 
  `💪 Keep earning! You need $${(10 - existingUser.balance).toFixed(4)} more to reach minimum withdrawal.`}

Ready to continue earning? 👇`);
      }
      
      // Send Web App button
      await this.sendWebAppButton(chatId, telegramId);
      
    } catch (error) {
      console.error('❌ Error in handleStartCommand:', error);
      await this.sendMessage(chatId, '❌ Something went wrong. Please try again later.');
    }
  }
  
  // Process referral when new user joins
  private async processReferral(referrerTelegramId: string, newUserTelegramId: string) {
    try {
      console.log('🔄 Processing referral...');
      console.log('👤 New user:', newUserTelegramId);
      console.log('👨‍💼 Referrer:', referrerTelegramId);
      
      const referrer = await storage.getAdUserByTelegramId(referrerTelegramId);
      if (referrer) {
        console.log('✅ Referrer found:', referrer.username || referrer.telegramId);
        
        // Update referrer's stats
        const currentLevelReferrals = referrer.levelReferrals as any || { level1: 0, level2: 0, level3: 0, level4: 0 };
        
        await storage.updateAdUser(referrer.id, {
          referralCount: referrer.referralCount + 1,
          levelReferrals: {
            ...currentLevelReferrals,
            level1: (currentLevelReferrals.level1 || 0) + 1
          }
        });
        
        console.log('🎉 Referral processed! New count:', referrer.referralCount + 1);
        
        // Notify referrer about new referral
        await this.sendMessage(parseInt(referrer.telegramId!), `🎉 Great news! 
        
You got a new referral! 👥
Total referrals: ${referrer.referralCount + 1}
        
When your referral watches ads, you'll earn 10% commission! 💰`);
        
      } else {
        console.log('❌ Referrer not found:', referrerTelegramId);
      }
    } catch (error) {
      console.error('❌ Error processing referral:', error);
    }
  }
  
  // Send regular message
  private async sendMessage(chatId: number, text: string) {
    try {
      console.log(`📤 Attempting to send message to chat ${chatId}...`);
      const response = await fetch(`https://api.telegram.org/bot${this.botToken}/sendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: text,
          parse_mode: 'HTML'
        }),
      });
      
      const result = await response.json();
      if (!result.ok) {
        console.error('❌ Failed to send message:', result);
      } else {
        console.log('✅ Message sent successfully!');
      }
      return result;
    } catch (error) {
      console.error('❌ Error sending message:', error);
    }
  }
  
  // Send Web App button
  private async sendWebAppButton(chatId: number, telegramId: string) {
    try {
      // Auto-detect web app URL from environment variables
      let webAppUrl = process.env.APP_URL || process.env.WEBAPP_URL;
      
      if (!webAppUrl) {
        // Try different deployment platform patterns
        if (process.env.VERCEL_URL) {
          webAppUrl = `https://${process.env.VERCEL_URL}`;
        } else if (process.env.RAILWAY_PUBLIC_DOMAIN) {
          webAppUrl = `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`;
        } else if (process.env.RENDER_EXTERNAL_URL) {
          webAppUrl = process.env.RENDER_EXTERNAL_URL;
        } else if (process.env.REPL_SLUG && process.env.REPL_OWNER) {
          webAppUrl = `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co`;
        } else {
          // Development fallback
          webAppUrl = process.env.NODE_ENV === 'development' 
            ? `http://localhost:5000`
            : 'https://your-domain.com'; // This should be set in environment
        }
      }
      
      console.log('🌐 Using web app URL:', webAppUrl);
      
      const response = await fetch(`https://api.telegram.org/bot${this.botToken}/sendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: '🚀 Click the button below to start earning!',
          reply_markup: {
            inline_keyboard: [[
              {
                text: '💰 Open Earn Ads Pro',
                web_app: {
                  url: webAppUrl
                }
              }
            ]]
          }
        }),
      });
      
      const result = await response.json();
      if (!result.ok) {
        console.error('❌ Failed to send web app button:', result);
      } else {
        console.log('✅ Web app button sent successfully!');
      }
      return result;
    } catch (error) {
      console.error('❌ Error sending web app button:', error);
    }
  }
}

// Export singleton instance
export const telegramBot = new TelegramBot();