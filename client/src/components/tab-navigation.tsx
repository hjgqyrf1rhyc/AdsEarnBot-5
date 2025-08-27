import { TABS } from "@/lib/constants";

interface TabNavigationProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

export default function TabNavigation({ currentTab, onTabChange }: TabNavigationProps) {
  const tabs = [
    { id: TABS.DASHBOARD, label: 'Dashboard', icon: 'fas fa-home' },
    { id: TABS.TASKS, label: 'Tasks', icon: 'fas fa-tasks' },
    { id: TABS.REFERRAL, label: 'Referral', icon: 'fas fa-users' },
    { id: TABS.LEADERBOARD, label: 'Ranking', icon: 'fas fa-trophy' }
  ];

  return (
    <div className="bg-dark-card rounded-xl mb-6 shadow-lg overflow-hidden">
      <div className="flex border-b border-gray-700">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex-1 py-3 px-4 text-center transition-colors ${
              currentTab === tab.id
                ? 'text-green-primary border-b-2 border-green-primary bg-dark-input'
                : 'text-gray-400 hover:text-white'
            }`}
            data-testid={`tab-${tab.id}`}
          >
            <i className={`${tab.icon} mr-2`}></i>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
