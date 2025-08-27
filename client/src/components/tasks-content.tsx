import { UserData } from "@/lib/auth";
import { formatDollarAmount } from "@/lib/validation";

interface TasksContentProps {
  userData: UserData;
  onUserDataUpdate: (updates: Partial<UserData>) => void;
}

interface Task {
  id: string;
  title: string;
  description: string;
  reward: number;
  icon: string;
  iconColor: string;
  type: string;
}

export default function TasksContent({ userData, onUserDataUpdate }: TasksContentProps) {
  const dailyTasks: Task[] = [
    {
      id: 'watch_5_ads',
      title: 'Watch 5 Ads',
      description: 'Complete 5 ad views today',
      reward: 0.05,
      icon: 'fas fa-play-circle',
      iconColor: 'text-green-500',
      type: 'daily_ads'
    },
    {
      id: 'watch_10_ads',
      title: 'Watch 10 Ads',
      description: 'Complete 10 ad views today',
      reward: 0.10,
      icon: 'fas fa-fire',
      iconColor: 'text-orange-500',
      type: 'daily_ads'
    },
    {
      id: 'watch_25_ads',
      title: 'Watch 25 Ads',
      description: 'Complete 25 ad views today',
      reward: 0.25,
      icon: 'fas fa-gem',
      iconColor: 'text-purple-500',
      type: 'daily_ads'
    },
    {
      id: 'watch_50_ads',
      title: 'Watch 50 Ads',
      description: 'Complete 50 ad views today',
      reward: 0.50,
      icon: 'fas fa-crown',
      iconColor: 'text-yellow-500',
      type: 'daily_ads'
    },
    {
      id: 'daily_login',
      title: 'Daily Login',
      description: 'Login and claim daily bonus',
      reward: 0.087,
      icon: 'fas fa-calendar-check',
      iconColor: 'text-blue-500',
      type: 'daily_bonus'
    },
    {
      id: 'consecutive_days',
      title: '7 Day Streak',
      description: 'Login for 7 consecutive days',
      reward: 0.50,
      icon: 'fas fa-trophy',
      iconColor: 'text-gold-500',
      type: 'streak'
    }
  ];

  const handleClaimTask = (taskId: string) => {
    // Check if task can be completed based on current progress
    const task = dailyTasks.find(t => t.id === taskId);
    if (!task) return;

    if (task.type === 'daily_ads') {
      const targetAds = parseInt(task.id.split('_')[1]);
      if (userData.watchedAdsCount >= targetAds) {
        // Check if already claimed today
        const today = new Date().toDateString();
        const claimedTasks = userData.claimedTasks || {};
        const taskKey = `${taskId}_${today}`;
        
        if (!claimedTasks[taskKey]) {
          // Claim the reward
          onUserDataUpdate({
            earnedDollars: userData.earnedDollars + task.reward,
            balance: userData.balance + task.reward,
            totalTasksCompleted: userData.totalTasksCompleted + 1,
            claimedTasks: {
              ...claimedTasks,
              [taskKey]: true
            }
          });
          
          console.log(`Task ${taskId} claimed! Reward: $${task.reward}`);
        } else {
          console.log('Task already claimed today');
        }
      } else {
        console.log(`Need ${targetAds - userData.watchedAdsCount} more ads to complete this task`);
      }
    } else if (task.type === 'daily_bonus') {
      console.log('Go to Dashboard to claim daily bonus');
    } else if (task.type === 'streak') {
      if (userData.consecutiveDays >= 7) {
        // Check if already claimed
        const claimedTasks = userData.claimedTasks || {};
        const streakKey = `streak_${Math.floor(userData.consecutiveDays / 7)}`;
        
        if (!claimedTasks[streakKey]) {
          onUserDataUpdate({
            earnedDollars: userData.earnedDollars + task.reward,
            balance: userData.balance + task.reward,
            totalTasksCompleted: userData.totalTasksCompleted + 1,
            claimedTasks: {
              ...claimedTasks,
              [streakKey]: true
            }
          });
          
          console.log(`Streak reward claimed! Reward: $${task.reward}`);
        } else {
          console.log('Streak reward already claimed');
        }
      }
    }
  };

  return (
    <div className="tab-content">
      <div className="bg-dark-card rounded-xl p-6 mb-6 shadow-lg">
        <h3 className="text-lg font-bold mb-4 flex items-center">
          <i className="fas fa-clipboard-list text-purple-500 mr-2"></i>Daily Tasks
        </h3>
        
        <div className="mb-4 text-center">
          <p className="text-sm text-gray-400">
            Complete daily ad viewing tasks for bonus rewards
          </p>
          <p className="text-green-primary font-bold">
            Today's Ads Watched: {userData.watchedAdsCount}
          </p>
        </div>

        <div className="space-y-4">
          {dailyTasks.map((task) => {
            let isCompleted = false;
            let canClaim = false;
            let alreadyClaimed = false;
            let progress = '';
            
            if (task.type === 'daily_ads') {
              const targetAds = parseInt(task.id.split('_')[1]);
              const today = new Date().toDateString();
              const claimedTasks = userData.claimedTasks || {};
              const taskKey = `${task.id}_${today}`;
              
              isCompleted = userData.watchedAdsCount >= targetAds;
              canClaim = isCompleted && !claimedTasks[taskKey];
              alreadyClaimed = claimedTasks[taskKey] || false;
              progress = `${Math.min(userData.watchedAdsCount, targetAds)}/${targetAds}`;
            } else if (task.type === 'daily_bonus') {
              const today = new Date().toDateString();
              isCompleted = userData.lastBonusClaimDate === today;
              canClaim = false; // Handle in dashboard
              progress = isCompleted ? 'Claimed' : 'Available';
            } else if (task.type === 'streak') {
              const claimedTasks = userData.claimedTasks || {};
              const streakKey = `streak_${Math.floor(userData.consecutiveDays / 7)}`;
              
              isCompleted = userData.consecutiveDays >= 7;
              canClaim = isCompleted && !claimedTasks[streakKey];
              alreadyClaimed = claimedTasks[streakKey] || false;
              progress = `${userData.consecutiveDays}/7 days`;
            }

            return (
              <div
                key={task.id}
                className={`flex justify-between items-center p-4 rounded-lg transition-all ${
                  alreadyClaimed 
                    ? 'bg-green-600 bg-opacity-20 border border-green-500' 
                    : canClaim
                    ? 'bg-yellow-600 bg-opacity-20 border border-yellow-500 animate-pulse'
                    : isCompleted
                    ? 'bg-blue-600 bg-opacity-20 border border-blue-500'
                    : 'bg-dark-input hover:bg-opacity-80'
                }`}
                data-testid={`task-${task.id}`}
              >
                <div className="flex items-center">
                  <i className={`${task.icon} ${task.iconColor} mr-3 text-xl`}></i>
                  <div>
                    <p className="font-medium">{task.title}</p>
                    <p className="text-sm text-gray-400">{task.description}</p>
                    <p className="text-xs text-blue-400">{progress}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-primary">
                    {formatDollarAmount(task.reward, 2)}
                  </p>
                  <button
                    onClick={() => handleClaimTask(task.id)}
                    disabled={!canClaim && !alreadyClaimed && !isCompleted}
                    className={`text-xs px-3 py-1 rounded-full mt-1 transition-colors ${
                      alreadyClaimed
                        ? 'bg-green-500 text-white cursor-not-allowed'
                        : canClaim
                        ? 'bg-yellow-500 text-dark-bg hover:bg-yellow-600 animate-pulse'
                        : isCompleted
                        ? 'bg-green-500 text-white cursor-not-allowed'
                        : 'bg-gray-500 text-gray-300 cursor-not-allowed'
                    }`}
                    data-testid={`claim-task-${task.id}`}
                  >
                    {alreadyClaimed 
                      ? 'Claimed' 
                      : canClaim 
                      ? 'Claim' 
                      : isCompleted 
                      ? 'Completed' 
                      : 'Claim'
                    }
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Daily Progress */}
        <div className="mt-6">
          <h4 className="font-bold mb-3 text-center">Daily Progress</h4>
          <div className="bg-dark-input p-4 rounded-lg">
            <div className="text-center mb-3">
              <p className="text-2xl font-bold text-green-primary">{userData.watchedAdsCount}</p>
              <p className="text-sm text-gray-400">Ads Watched Today</p>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">5 Ads Goal</span>
                <div className="flex-1 mx-3 bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((userData.watchedAdsCount / 5) * 100, 100)}%` }}
                  ></div>
                </div>
                <span className="text-xs text-green-primary">{Math.min(userData.watchedAdsCount, 5)}/5</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm">25 Ads Goal</span>
                <div className="flex-1 mx-3 bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((userData.watchedAdsCount / 25) * 100, 100)}%` }}
                  ></div>
                </div>
                <span className="text-xs text-purple-400">{Math.min(userData.watchedAdsCount, 25)}/25</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm">50 Ads Goal</span>
                <div className="flex-1 mx-3 bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-yellow-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((userData.watchedAdsCount / 50) * 100, 100)}%` }}
                  ></div>
                </div>
                <span className="text-xs text-yellow-400">{Math.min(userData.watchedAdsCount, 50)}/50</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
