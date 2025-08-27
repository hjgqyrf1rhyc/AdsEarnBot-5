import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Types for API responses
export interface AuthUser {
  id: string;
  telegramId: string;
  username: string;
  watchedAdsCount: number;
  earnedDollars: number;
  balance: number;
  consecutiveDays: number;
  lastLoginDate: string;
  lastBonusClaimDate: string;
  achievements: string[];
  referralCount: number;
  referralEarnings: number;
  levelReferrals: any;
  levelEarnings: any;
  totalTasksCompleted: number;
  claimedTasks: any;
}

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

// Hook to get current user
export function useAuth() {
  return useQuery<{ user: AuthUser } | null>({
    queryKey: ['/api', 'auth', 'me'],
    retry: false,
  });
}

// Hook to update user data
export function useUpdateUser() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (updates: Partial<UserData>) => {
      const response = await fetch('/api/auth/user', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for session
        body: JSON.stringify(updates),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update user');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api', 'auth', 'me'] });
    },
  });
}

// Convert AuthUser to UserData format for compatibility
export function authUserToUserData(authUser: AuthUser): UserData {
  return {
    watchedAdsCount: authUser.watchedAdsCount,
    earnedDollars: authUser.earnedDollars,
    balance: authUser.balance,
    consecutiveDays: authUser.consecutiveDays,
    lastLoginDate: authUser.lastLoginDate,
    lastBonusClaimDate: authUser.lastBonusClaimDate,
    achievements: authUser.achievements,
    referralCount: authUser.referralCount,
    referralEarnings: authUser.referralEarnings,
    levelReferrals: authUser.levelReferrals || {
      level1: 0,
      level2: 0,
      level3: 0,
      level4: 0
    },
    levelEarnings: authUser.levelEarnings || {
      level1: 0,
      level2: 0,
      level3: 0,
      level4: 0
    },
    totalTasksCompleted: authUser.totalTasksCompleted,
    claimedTasks: authUser.claimedTasks || {},
  };
}