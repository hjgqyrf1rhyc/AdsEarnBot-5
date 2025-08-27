export interface UserData {
  watchedAdsCount: number;
  earnedDollars: number;
  consecutiveDays: number;
  lastLoginDate: string;
  lastBonusClaimDate: string;
  achievements: string[];
  referralCount: number;
  referralEarnings: number;
  levelReferrals: {
    level1: number;
    level2: number;
    level3: number;
    level4: number;
  };
  levelEarnings: {
    level1: number;
    level2: number;
    level3: number;
    level4: number;
  };
  totalTasksCompleted: number;
  claimedTasks: { [key: string]: boolean };
  balance: number;
}

const DEFAULT_USER_DATA: UserData = {
  watchedAdsCount: 0,
  earnedDollars: 0,
  consecutiveDays: 0,
  lastLoginDate: '',
  lastBonusClaimDate: '',
  achievements: [],
  referralCount: 0,
  referralEarnings: 0,
  levelReferrals: {
    level1: 0,
    level2: 0,
    level3: 0,
    level4: 0
  },
  levelEarnings: {
    level1: 0,
    level2: 0,
    level3: 0,
    level4: 0
  },
  totalTasksCompleted: 0,
  claimedTasks: {},
  balance: 0
};

export class StorageManager {
  private static STORAGE_KEY = 'monetag_user_data';

  static getUserData(): UserData {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        return { ...DEFAULT_USER_DATA, ...parsed };
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
    return DEFAULT_USER_DATA;
  }

  static saveUserData(userData: UserData): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(userData));
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  }

  static updateUserData(updates: Partial<UserData>): UserData {
    const currentData = this.getUserData();
    const newData = { ...currentData, ...updates };
    this.saveUserData(newData);
    return newData;
  }

  static addEarning(amount: number, type: string): UserData {
    const currentData = this.getUserData();
    const newData = {
      ...currentData,
      earnedDollars: currentData.earnedDollars + amount
    };

    if (type === 'ad') {
      newData.watchedAdsCount = currentData.watchedAdsCount + 1;
    } else if (type === 'referral') {
      newData.referralEarnings = currentData.referralEarnings + amount;
    }

    this.saveUserData(newData);
    return newData;
  }

  static spendDollars(amount: number): UserData {
    const currentData = this.getUserData();
    const newData = {
      ...currentData,
      earnedDollars: Math.max(0, currentData.earnedDollars - amount)
    };
    this.saveUserData(newData);
    return newData;
  }
}
