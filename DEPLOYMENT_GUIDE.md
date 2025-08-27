# 🚀 Deployment Guide - Telegram Bot Ad Reward System

## 📋 Pre-Deployment Checklist

### 1. Required Environment Variables
Before deploying, set these environment variables on your hosting platform:

```bash
# Database (Required)
DATABASE_URL=your_postgresql_connection_string

# Telegram Bot (Required)
TELEGRAM_BOT_TOKEN=your_telegram_bot_token

# App URL (Required for Telegram WebApp)
APP_URL=https://your-deployed-domain.com
# OR
WEBAPP_URL=https://your-deployed-domain.com

# Session Security (Recommended)
SESSION_SECRET=your-secure-random-secret-key

# Optional: Webhook URL (will auto-detect if not set)
WEBHOOK_URL=https://your-deployed-domain.com/api/telegram/webhook
```

### 2. Popular Deployment Platforms

#### 🔥 Vercel Deployment
```bash
# Set environment variables in Vercel dashboard
VERCEL_URL=automatically_set_by_vercel
APP_URL=https://your-project.vercel.app
```

#### 🚂 Railway Deployment
```bash
# Set environment variables in Railway dashboard
RAILWAY_PUBLIC_DOMAIN=automatically_set_by_railway
APP_URL=https://your-app.railway.app
```

#### 🎨 Render Deployment
```bash
# Set environment variables in Render dashboard
RENDER_EXTERNAL_URL=automatically_set_by_render
APP_URL=https://your-app.onrender.com
```

#### 🐙 Netlify Functions
```bash
APP_URL=https://your-site.netlify.app
```

#### 💎 Heroku Deployment
```bash
APP_URL=https://your-app.herokuapp.com
```

#### 🔄 Replit Deployment
```bash
REPL_SLUG=your_repl_name
REPL_OWNER=your_username
# App will auto-configure
```

## 🛠️ Post-Deployment Steps

### 1. Initialize Database
After deployment, your database tables will be created automatically. But you can force it:

```bash
# Run this command in your deployment terminal (if available)
npm run db:push
```

### 2. Set Up Telegram Webhook
After your app is deployed and live, initialize the Telegram bot webhook:

**Method 1: HTTP Request**
```bash
curl -X POST https://your-deployed-domain.com/api/telegram/init
```

**Method 2: Browser**
Go to: `https://your-deployed-domain.com/api/telegram/init`

**Response should look like:**
```json
{
  "success": true,
  "botInfo": {
    "id": 8275118643,
    "username": "Earn_Ads_Pro_bot",
    "first_name": "Earn Ads"
  },
  "webhook": {
    "ok": true,
    "result": true,
    "description": "Webhook was set"
  },
  "webhookUrl": "https://your-deployed-domain.com/api/telegram/webhook"
}
```

### 3. Test Your Bot
1. Go to your Telegram bot: `@Earn_Ads_Pro_bot`
2. Send `/start` command
3. You should receive a welcome message with instructions
4. Click the "💰 Open Earn Ads Pro" button
5. Your mini app should open

## 🔧 Platform-Specific Instructions

### Vercel
1. Connect your GitHub repo to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on git push
4. Run initialization: `https://your-app.vercel.app/api/telegram/init`

### Railway
1. Connect your GitHub repo to Railway
2. Set environment variables in Railway dashboard
3. Deploy automatically on git push
4. Run initialization: `https://your-app.railway.app/api/telegram/init`

### Render
1. Connect your GitHub repo to Render
2. Set environment variables in Render dashboard
3. Deploy automatically on git push
4. Run initialization: `https://your-app.onrender.com/api/telegram/init`

### Netlify
1. Build command: `npm run build`
2. Publish directory: `dist`
3. Set environment variables in Netlify dashboard
4. For serverless functions, ensure your API routes are configured

## 🚨 Troubleshooting

### Bot Not Responding to /start
1. Check if webhook is set correctly:
   ```bash
   curl https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getWebhookInfo
   ```

2. Re-initialize webhook:
   ```bash
   curl -X POST https://your-domain.com/api/telegram/init
   ```

### Database Connection Issues
1. Ensure `DATABASE_URL` is set correctly
2. Check if your hosting platform supports PostgreSQL
3. Verify database is accessible from your deployed app

### Mini App Not Opening
1. Ensure `APP_URL` environment variable is set
2. Check browser console for errors
3. Verify HTTPS is enabled (required for Telegram WebApp)

## 📊 Testing Endpoints

After deployment, test these endpoints:

- **API Health**: `GET https://your-domain.com/api/test`
- **Bot Info**: `GET https://api.telegram.org/bot<TOKEN>/getMe`  
- **Webhook Status**: `GET https://api.telegram.org/bot<TOKEN>/getWebhookInfo`
- **Initialize Bot**: `POST https://your-domain.com/api/telegram/init`

## ✅ Success Verification

Your deployment is successful when:
1. ✅ All API endpoints return 200 status
2. ✅ Database connection works
3. ✅ Telegram webhook is set (getWebhookInfo returns your URL)
4. ✅ Bot responds to `/start` with welcome message
5. ✅ Mini app opens when button is clicked
6. ✅ Users can watch ads and earn money

---

**Need Help?** 
- Check logs on your deployment platform
- Verify all environment variables are set
- Test each component individually