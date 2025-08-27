import { useState, useEffect, useRef } from "react";
import { APP_CONFIG, TABS } from "@/lib/constants";
import { calculateProgress, formatDollarAmount } from "@/lib/validation";
import { useAuth, useUpdateUser, authUserToUserData, type UserData } from "@/lib/auth";
import TabNavigation from "./tab-navigation";
import DashboardContent from "./dashboard-content";
import TasksContent from "./tasks-content";
import ReferralContent from "./referral-content";
import LeaderboardContent from "./leaderboard-content";
import WithdrawalForm from "./withdrawal-form";

declare global {
  interface Window {
    show_9613601: () => Promise<void>;
  }
}

export default function AdRewardSystem() {
  const { data: authUser, isLoading } = useAuth();
  const updateUserMutation = useUpdateUser();
  const [currentTab, setCurrentTab] = useState<string>(TABS.DASHBOARD);
  const [isAdLoading, setIsAdLoading] = useState(false);
  const scriptLoaded = useRef(false);
  
  // Convert authenticated user to UserData format  
  const userData: UserData = authUser?.user ? authUserToUserData(authUser.user) : {
    watchedAdsCount: 0,
    earnedDollars: 0,
    consecutiveDays: 0,
    lastLoginDate: '',
    lastBonusClaimDate: '',
    achievements: [],
    referralCount: 0,
    referralEarnings: 0,
    levelReferrals: { level1: 0, level2: 0, level3: 0, level4: 0 },
    levelEarnings: { level1: 0, level2: 0, level3: 0, level4: 0 },
    totalTasksCompleted: 0,
    claimedTasks: {},
    balance: 0
  };

  // Debug log to check user data
  useEffect(() => {
    if (authUser) {
      console.log('🔍 Current authUser:', authUser);
      console.log('🔍 Converted userData:', userData);
      console.log('🔍 User Balance:', userData.balance);
      console.log('🔍 User Earned Dollars:', userData.earnedDollars);
      console.log('🔍 User Referral Earnings:', userData.referralEarnings);
    }
  }, [authUser, userData]);

  // Helper function to update user data
  const updateUserData = async (updates: Partial<UserData>) => {
    try {
      await updateUserMutation.mutateAsync(updates);
    } catch (error) {
      console.error('Failed to update user data:', error);
    }
  };

  useEffect(() => {
    // Load external ad script
    if (!scriptLoaded.current) {
      const script = document.createElement('script');
      script.src = '//whephiwums.com/vignette.min.js';
      script.setAttribute('data-zone', APP_CONFIG.AD_ZONE_ID);
      script.setAttribute('data-sdk', `show_${APP_CONFIG.AD_ZONE_ID}`);
      document.head.appendChild(script);
      scriptLoaded.current = true;
    }

    // Check daily login bonus
    checkDailyLogin();
  }, []);

  const checkDailyLogin = () => {
    const today = new Date().toDateString();
    const lastLogin = userData.lastLoginDate;

    if (lastLogin !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const consecutiveDays = lastLogin === yesterday.toDateString() 
        ? userData.consecutiveDays + 1 
        : 1;

      updateUserData({
        lastLoginDate: today,
        consecutiveDays
      });
    }
  };

  const watchAd = async () => {
    if (isAdLoading) return;
    
    setIsAdLoading(true);
    
    try {
      if (typeof window.show_9613601 === 'function') {
        await window.show_9613601();
        
        // Update user data with proper balance calculation
        const newEarnings = userData.earnedDollars + APP_CONFIG.DOLLARS_PER_AD;
        const newAdsCount = userData.watchedAdsCount + 1;
        const newBalance = newEarnings + userData.referralEarnings;
        
        await updateUserData({
          earnedDollars: newEarnings,
          balance: newBalance,
          watchedAdsCount: newAdsCount
        });
        
        // Show earning animation
        showEarningAnimation();
        
        // Check for achievements with new data
        checkAchievements({ 
          ...userData, 
          earnedDollars: newEarnings, 
          watchedAdsCount: newAdsCount 
        });
      } else {
        // For development/testing, still add earnings
        const newEarnings = userData.earnedDollars + APP_CONFIG.DOLLARS_PER_AD;
        const newAdsCount = userData.watchedAdsCount + 1;
        const newBalance = newEarnings + userData.referralEarnings;
        
        await updateUserData({
          earnedDollars: newEarnings,
          balance: newBalance,
          watchedAdsCount: newAdsCount
        });
        showEarningAnimation();
      }
    } catch (error) {
      console.error('Error showing ad:', error);
    } finally {
      setIsAdLoading(false);
    }
  };

  const showEarningAnimation = () => {
    const earnedElement = document.getElementById('earned-dollars');
    const balanceElement = document.getElementById('balance');
    
    if (earnedElement) {
      earnedElement.classList.add('scale-110', 'text-yellow-400');
      setTimeout(() => {
        earnedElement.classList.remove('scale-110', 'text-yellow-400');
      }, 500);
    }
    
    if (balanceElement) {
      balanceElement.classList.add('scale-110', 'text-green-400');
      setTimeout(() => {
        balanceElement.classList.remove('scale-110', 'text-green-400');
      }, 500);
    }
  };

  const checkAchievements = (data: UserData) => {
    const newAchievements: string[] = [];
    
    if (data.watchedAdsCount >= 1 && !data.achievements.includes('first_ad')) {
      newAchievements.push('first_ad');
    }
    if (data.watchedAdsCount >= 10 && !data.achievements.includes('ten_ads')) {
      newAchievements.push('ten_ads');
    }
    if (data.watchedAdsCount >= 100 && !data.achievements.includes('hundred_ads')) {
      newAchievements.push('hundred_ads');
    }
    if (data.earnedDollars >= 1.0 && !data.achievements.includes('first_dollar')) {
      newAchievements.push('first_dollar');
    }
    if (data.earnedDollars >= 10.0 && !data.achievements.includes('ten_dollars')) {
      newAchievements.push('ten_dollars');
    }

    if (newAchievements.length > 0) {
      updateUserData({
        achievements: [...data.achievements, ...newAchievements]
      });
    }
  };

  const claimDailyBonus = () => {
    const bonusAmount = 0.087;
    const today = new Date().toDateString();
    const newEarnings = userData.earnedDollars + bonusAmount;
    const newBalance = newEarnings + userData.referralEarnings;
    
    updateUserData({
      earnedDollars: newEarnings,
      balance: newBalance,
      lastBonusClaimDate: today
    });
    showEarningAnimation();
  };

  const handleWithdrawal = (amount: number) => {
    const newBalance = Math.max(0, userData.balance - amount);
    updateUserData({
      balance: newBalance
    });
  };

  const progressPercentage = calculateProgress(userData.watchedAdsCount);
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (progressPercentage / 100) * circumference;

  const renderTabContent = () => {
    switch (currentTab) {
      case TABS.DASHBOARD:
        return (
          <DashboardContent 
            userData={userData} 
            onClaimDailyBonus={claimDailyBonus}
          />
        );
      case TABS.TASKS:
        return <TasksContent userData={userData} onUserDataUpdate={updateUserData} />;
      case TABS.REFERRAL:
        return <ReferralContent userData={userData} />;
      case TABS.LEADERBOARD:
        return <LeaderboardContent userData={userData} />;
      default:
        return null;
    }
  };

  return (
    <div className="bg-dark-bg text-white min-h-screen font-sans">
      <div className="container mx-auto px-4 py-6 max-w-md">
        {/* Header Section */}
        <div className="bg-dark-card rounded-xl p-6 mb-6 text-center shadow-lg slide-in">
          <h1 className="text-2xl font-bold text-green-primary mb-2" data-testid="app-title">
            <i className="fas fa-dollar-sign mr-2"></i>MoneTag Telegram Bot
          </h1>
          <div 
            className="bg-green-primary text-dark-bg px-4 py-2 rounded-lg text-sm font-medium cursor-pointer hover:bg-green-hover transition-colors" 
            onClick={() => window.open('https://t.me/greenfoxteam', '_blank')}
            data-testid="developer-credit"
          >
            <i className="fas fa-code mr-2"></i>Developed by Green Fox Team
          </div>
          <p className="text-gray-400 text-sm mt-3">Work hard, earn smart!</p>
        </div>

        {/* User Stats Dashboard */}
        <div className="bg-dark-card rounded-xl p-6 mb-6 shadow-lg">
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center">
              <p className="text-gray-400 text-sm">Watched Ads</p>
              <p className="text-2xl font-bold" data-testid="watched-ads" id="watched-ads">
                {userData.watchedAdsCount}
              </p>
            </div>
            <div className="text-center">
              <p className="text-gray-400 text-sm">Total Earned</p>
              <p 
                className="text-2xl font-bold text-green-primary transition-all duration-300" 
                data-testid="earned-dollars" 
                id="earned-dollars"
              >
                {formatDollarAmount(userData.earnedDollars)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-gray-400 text-sm">Balance</p>
              <p 
                className="text-2xl font-bold text-yellow-400 transition-all duration-300" 
                data-testid="balance" 
                id="balance"
              >
                {formatDollarAmount(userData.balance)}
              </p>
            </div>
          </div>
          
          {/* Progress Circle */}
          <div className="flex justify-center mb-6">
            <div className="relative w-24 h-24">
              <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" stroke="#374151" strokeWidth="8" fill="none"/>
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  stroke="var(--green-primary)" 
                  strokeWidth="8" 
                  fill="none" 
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="progress-ring transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold" data-testid="ads-progress">
                  {Math.round(progressPercentage)}%
                </span>
              </div>
            </div>
          </div>

          {/* Watch Ad Button */}
          <button 
            onClick={watchAd}
            disabled={isAdLoading}
            className="w-full bg-green-primary hover:bg-green-hover text-white font-bold py-4 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="watch-ad-btn"
          >
            <i className="fas fa-play mr-2"></i>
            {isAdLoading ? 'Loading Ad...' : `Watch Ad (+${formatDollarAmount(APP_CONFIG.DOLLARS_PER_AD)})`}
          </button>
        </div>

        {/* Navigation Tabs */}
        <TabNavigation 
          currentTab={currentTab} 
          onTabChange={setCurrentTab} 
        />

        {/* Tab Content */}
        {renderTabContent()}

        {/* Withdrawal Section */}
        <WithdrawalForm 
          userData={userData}
          onWithdrawal={handleWithdrawal}
        />
      </div>
    </div>
  );
}
