import { UserData } from "@/lib/storage";
import { formatDollarAmount } from "@/lib/validation";

interface DashboardContentProps {
  userData: UserData;
  onClaimDailyBonus: () => void;
}

export default function DashboardContent({ userData, onClaimDailyBonus }: DashboardContentProps) {
  const dailyBonusAmount = 0.087;
  const today = new Date().toDateString();
  const canClaimBonus = userData.lastBonusClaimDate !== today;

  const achievements = [
    { id: 'first_ad', name: 'First Ad', icon: 'fas fa-star', unlocked: userData.achievements.includes('first_ad') },
    { id: 'ten_ads', name: '10 Ads', icon: 'fas fa-fire', unlocked: userData.achievements.includes('ten_ads') },
    { id: 'first_dollar', name: '$1 Earned', icon: 'fas fa-gem', unlocked: userData.achievements.includes('first_dollar') }
  ];


  return (
    <div className="tab-content">
      {/* Daily Login Bonus */}
      <div className="bg-dark-card rounded-xl p-6 mb-6 shadow-lg">
        <h3 className="text-lg font-bold mb-4 flex items-center">
          <i className="fas fa-calendar-check text-yellow-500 mr-2"></i>Daily Login Bonus
        </h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm">
              Day <span className="text-green-primary">{userData.consecutiveDays}</span> of consecutive logins
            </p>
            <p className="text-green-primary font-bold">
              Today's Bonus: {formatDollarAmount(dailyBonusAmount, 2)}
            </p>
          </div>
          <button
            onClick={onClaimDailyBonus}
            disabled={!canClaimBonus}
            className="bg-yellow-500 hover:bg-yellow-600 text-dark-bg font-bold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="claim-daily-bonus"
          >
            <i className="fas fa-gift mr-2"></i>
            {canClaimBonus ? 'Claim' : 'Claimed'}
          </button>
        </div>
      </div>

      {/* Achievements */}
      <div className="bg-dark-card rounded-xl p-6 mb-6 shadow-lg">
        <h3 className="text-lg font-bold mb-4 flex items-center">
          <i className="fas fa-medal text-yellow-500 mr-2"></i>Achievements
        </h3>
        <div className="grid grid-cols-3 gap-4">
          {achievements.map((achievement) => (
            <div
              key={achievement.id}
              className={`text-center p-3 rounded-lg transition-all ${
                achievement.unlocked 
                  ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-dark-bg achievement-badge' 
                  : 'bg-dark-input opacity-50'
              }`}
              data-testid={`achievement-${achievement.id}`}
            >
              <i className={`${achievement.icon} text-2xl mb-2 ${
                achievement.unlocked ? 'text-dark-bg' : 'text-gray-500'
              }`}></i>
              <p className="text-xs">{achievement.name}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
