import { useState, useEffect } from 'react';
import { TelegramAuth, type TelegramUser } from '@/lib/telegram';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

interface AuthResponse {
  success: boolean;
  user: {
    id: string;
    telegramId: string;
    username: string;
    telegramUser: TelegramUser;
  };
}

interface UserResponse {
  user: {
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
  };
}

export default function TelegramAuthComponent({ children }: { children: React.ReactNode }) {
  const [isInitialized, setIsInitialized] = useState(false);
  const [telegramUser, setTelegramUser] = useState<TelegramUser | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Initialize Telegram Web App
  useEffect(() => {
    const webApp = TelegramAuth.init();
    if (webApp) {
      const user = TelegramAuth.getUser();
      setTelegramUser(user);
    }
    setIsInitialized(true);
  }, []);

  // Check authentication status  
  const { data: authUser, isLoading: isCheckingAuth } = useQuery({
    queryKey: ['/api', 'auth', 'me'],
    enabled: isInitialized,
    retry: false,
  });

  // Telegram authentication mutation
  const telegramAuthMutation = useMutation({
    mutationFn: async () => {
      const initData = TelegramAuth.getInitData();
      const response = await fetch('/api/auth/telegram', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for session
        body: JSON.stringify({ initData }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Authentication failed');
      }
      
      return response.json() as Promise<AuthResponse>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api', 'auth', 'me'] });
      toast({
        title: "🎉 স্বাগতম!",
        description: "সফলভাবে লগইন হয়েছে! এখন আপনি অ্যাড দেখে টাকা আয় করতে পারবেন।",
      });
    },
  });

  // Login with mock data for development (when not in Telegram)
  const devLoginMutation = useMutation({
    mutationFn: async () => {
      // Create mock Telegram init data for development
      const mockInitData = 'user=%7B%22id%22%3A123456789%2C%22first_name%22%3A%22Test%22%2C%22last_name%22%3A%22User%22%2C%22username%22%3A%22testuser%22%7D&auth_date=1735862400&hash=mock_hash';
      
      const response = await fetch('/api/auth/telegram', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for session
        body: JSON.stringify({ initData: mockInitData }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Authentication failed');
      }
      
      return response.json() as Promise<AuthResponse>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api', 'auth', 'me'] });
      toast({
        title: "🎉 ডেভেলপমেন্ট লগইন সফল!",
        description: "এখন আপনি অ্যাপ টেস্ট করতে পারেন এবং অ্যাড দেখে টাকা আয় করতে পারেন।",
      });
    },
  });

  if (!isInitialized || isCheckingAuth) {
    return (
      <div className="bg-dark-bg text-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-primary mx-auto mb-4"></div>
          <p className="text-gray-400">Initializing...</p>
        </div>
      </div>
    );
  }

  // If user is authenticated, show the main app
  if (authUser && authUser.user) {
    return <>{children}</>;
  }

  // Show login screen
  return (
    <div className="bg-dark-bg text-white min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-dark-card border-gray-600">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-green-primary">
            <i className="fas fa-dollar-sign mr-2"></i>
            MoneTag Telegram Bot
          </CardTitle>
          <CardDescription className="text-gray-400">
            Earn money by watching ads
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {telegramUser ? (
            <div className="text-center">
              <div className="bg-dark-input p-4 rounded-lg mb-4">
                <i className="fab fa-telegram text-blue-500 text-3xl mb-2"></i>
                <p className="text-sm text-gray-400">Welcome,</p>
                <p className="font-semibold">{TelegramAuth.getUserDisplayName()}</p>
              </div>
              
              <Button
                onClick={() => telegramAuthMutation.mutate()}
                disabled={telegramAuthMutation.isPending}
                className="w-full bg-green-primary hover:bg-green-hover text-white"
                data-testid="telegram-login"
              >
                {telegramAuthMutation.isPending ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Authenticating...
                  </div>
                ) : (
                  <>
                    <i className="fab fa-telegram mr-2"></i>
                    Start Earning
                  </>
                )}
              </Button>
              
              {telegramAuthMutation.error && (
                <p className="text-red-400 text-sm mt-2">
                  {telegramAuthMutation.error.message}
                </p>
              )}
            </div>
          ) : (
            <div className="text-center space-y-4">
              <div className="bg-yellow-600 bg-opacity-20 border border-yellow-500 p-4 rounded-lg">
                <i className="fas fa-exclamation-triangle text-yellow-500 text-2xl mb-2"></i>
                <p className="text-sm text-yellow-200">
                  This app works best when opened through Telegram
                </p>
              </div>
              
              {/* Development login - only show in development */}
              {process.env.NODE_ENV === 'development' && (
                <Button
                  onClick={() => devLoginMutation.mutate()}
                  disabled={devLoginMutation.isPending}
                  variant="outline"
                  className="w-full border-gray-600 hover:bg-gray-700"
                  data-testid="dev-login"
                >
                  {devLoginMutation.isPending ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-400 mr-2"></div>
                      Logging in...
                    </div>
                  ) : (
                    <>
                      <i className="fas fa-code mr-2"></i>
                      Development Login
                    </>
                  )}
                </Button>
              )}
              
              {(telegramAuthMutation.error || devLoginMutation.error) && (
                <p className="text-red-400 text-sm">
                  {telegramAuthMutation.error?.message || devLoginMutation.error?.message}
                </p>
              )}
              
              <div className="bg-dark-input p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-green-primary">How to use this app:</h3>
                <ol className="text-sm text-gray-300 space-y-1 text-left list-decimal list-inside">
                  <li>Open this bot in Telegram</li>
                  <li>Click "Open Web App" button</li>
                  <li>Start watching ads to earn money</li>
                  <li>Withdraw when you reach $10</li>
                </ol>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}