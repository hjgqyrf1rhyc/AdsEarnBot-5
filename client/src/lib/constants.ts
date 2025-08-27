export const APP_CONFIG = {
  MIN_WITHDRAW_DOLLARS: 10.00,
  ADMIN_USER_ID: 7694112804,
  BOT_TOKEN: "7215582420:AAFwK-yHiVXc8N4_Ujb4yMs3jm_sL9Hlbuw",
  DOLLARS_PER_AD: 0.0069,
  REFERRAL_COMMISSIONS: {
    LEVEL_1: 0.10, // 10%
    LEVEL_2: 0.05, // 5%
    LEVEL_3: 0.02, // 2%
    LEVEL_4: 0.01  // 1%
  },
  AD_ZONE_ID: '9613601'
};

export const PAYMENT_METHODS = {
  TRC20: 'trc20',
  BKASH: 'bkash'
} as const;

export const TABS = {
  DASHBOARD: 'dashboard',
  TASKS: 'tasks',
  REFERRAL: 'referral',
  LEADERBOARD: 'leaderboard'
} as const;
