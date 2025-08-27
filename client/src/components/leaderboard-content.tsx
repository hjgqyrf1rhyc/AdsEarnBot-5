import { UserData } from "@/lib/storage";
import { formatDollarAmount } from "@/lib/validation";

interface LeaderboardContentProps {
  userData: UserData;
}

interface LeaderboardUser {
  rank: number;
  username: string;
  adsWatched: number;
  earnings: number;
  isCurrentUser?: boolean;
}

export default function LeaderboardContent({ userData }: LeaderboardContentProps) {
  const leaderboardData: LeaderboardUser[] = [
    { rank: 1, username: '@topearner', adsWatched: 2450, earnings: 125.67 },
    { rank: 2, username: '@runner_up', adsWatched: 1890, earnings: 98.23 },
    { rank: 3, username: '@bronze_star', adsWatched: 1654, earnings: 87.45 },
    { rank: 4, username: '@consistent', adsWatched: 1456, earnings: 76.89 },
    { rank: 5, username: '@grinder', adsWatched: 1234, earnings: 65.12 },
    { rank: 6, username: '@dedicated', adsWatched: 1123, earnings: 59.87 },
    { rank: 7, username: '@hardworker', adsWatched: 998, earnings: 52.43 },
    { rank: 8, username: '@persistent', adsWatched: 876, earnings: 46.78 },
    { rank: 9, username: '@motivated', adsWatched: 765, earnings: 41.23 },
    { rank: 10, username: '@ambitious', adsWatched: 654, earnings: 35.67 }
  ];

  const currentUserRank = 47; // This would come from backend
  const currentUserEntry: LeaderboardUser = {
    rank: currentUserRank,
    username: '@you',
    adsWatched: userData.watchedAdsCount,
    earnings: userData.earnedDollars,
    isCurrentUser: true
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return { icon: 'fas fa-crown', color: 'text-yellow-500 bg-yellow-500' };
      case 2:
        return { icon: 'fas fa-medal', color: 'text-gray-400 bg-gray-400' };
      case 3:
        return { icon: 'fas fa-medal', color: 'text-orange-500 bg-orange-500' };
      default:
        return { icon: 'fas fa-user', color: 'text-gray-500 bg-gray-500' };
    }
  };

  const getRankBadgeColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-yellow-500';
      case 2:
        return 'bg-gray-400';
      case 3:
        return 'bg-orange-500';
      default:
        return 'bg-gray-600';
    }
  };

  return (
    <div className="tab-content">
      <div className="bg-dark-card rounded-xl p-6 mb-6 shadow-lg">
        <h3 className="text-lg font-bold mb-4 flex items-center">
          <i className="fas fa-crown text-yellow-500 mr-2"></i>Monthly Leaderboard
        </h3>
        
        <div className="mb-4 text-center">
          <p className="text-sm text-gray-400 mb-2">Current Month Rankings</p>
          <div className="bg-dark-input p-3 rounded-lg">
            <p className="text-green-primary font-bold">
              Total Prize Pool: $500
            </p>
            <p className="text-xs text-gray-400">
              Top 10 users share the monthly prize!
            </p>
          </div>
        </div>

        <div className="space-y-3 mb-6">
          {leaderboardData.map((user) => {
            const rankStyle = getRankIcon(user.rank);
            const badgeColor = getRankBadgeColor(user.rank);
            
            return (
              <div
                key={user.rank}
                className="flex items-center justify-between p-4 bg-dark-input rounded-lg hover:bg-opacity-80 transition-all"
                data-testid={`leaderboard-rank-${user.rank}`}
              >
                <div className="flex items-center">
                  <div className={`w-8 h-8 ${badgeColor} text-dark-bg rounded-full flex items-center justify-center font-bold mr-4`}>
                    {user.rank <= 3 ? (
                      <i className={rankStyle.icon}></i>
                    ) : (
                      user.rank
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{user.username}</p>
                    <p className="text-xs text-gray-400">{user.adsWatched} ads watched</p>
                  </div>
                </div>
                <span className="font-bold text-green-primary">
                  {formatDollarAmount(user.earnings, 2)}
                </span>
              </div>
            );
          })}
        </div>
        
        {/* Current User Position */}
        <div className="pt-4 border-t border-gray-700">
          <div className="flex items-center justify-between p-4 bg-green-primary bg-opacity-20 rounded-lg border border-green-primary">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-green-primary text-dark-bg rounded-full flex items-center justify-center font-bold mr-4">
                {currentUserEntry.rank}
              </div>
              <div>
                <p className="font-medium text-green-primary">@you</p>
                <p className="text-xs text-gray-400">Your current position</p>
              </div>
            </div>
            <span className="font-bold text-green-primary">
              {formatDollarAmount(currentUserEntry.earnings)}
            </span>
          </div>
        </div>

        {/* Prize Distribution */}
        <div className="mt-6">
          <h4 className="font-bold mb-3 text-center">Prize Distribution</h4>
          <div className="space-y-2">
            <div className="flex justify-between items-center p-2 bg-dark-input rounded">
              <span className="text-sm">🥇 1st Place</span>
              <span className="font-bold text-yellow-500">$200</span>
            </div>
            <div className="flex justify-between items-center p-2 bg-dark-input rounded">
              <span className="text-sm">🥈 2nd Place</span>
              <span className="font-bold text-gray-400">$150</span>
            </div>
            <div className="flex justify-between items-center p-2 bg-dark-input rounded">
              <span className="text-sm">🥉 3rd Place</span>
              <span className="font-bold text-orange-500">$100</span>
            </div>
            <div className="flex justify-between items-center p-2 bg-dark-input rounded">
              <span className="text-sm">📍 4th-10th Place</span>
              <span className="font-bold text-green-primary">$50 total</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
