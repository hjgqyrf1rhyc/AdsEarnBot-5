import { UserData } from "@/lib/storage";
import { formatDollarAmount } from "@/lib/validation";
import { APP_CONFIG } from "@/lib/constants";
import { useState } from "react";
import { useAuth } from "@/lib/auth";

interface ReferralContentProps {
  userData: UserData;
}

export default function ReferralContent({ userData }: ReferralContentProps) {
  const [copySuccess, setCopySuccess] = useState(false);
  const { data: authUser } = useAuth();
  
  // Generate dynamic referral link using user's telegram ID
  const telegramId = (authUser as any)?.user?.telegramId || (authUser as any)?.telegramId || "12345";
  const referralLink = `https://t.me/Earn_Ads_Pro_bot?start=ref_${telegramId}`;

  // Show only real referral data - no fake/dummy data
  const recentReferrals: { username: string; joinedDate: string; earnings: number }[] = [];

  const copyReferralLink = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = referralLink;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  };

  const shareOnTelegram = () => {
    const message = encodeURIComponent(
      `🚀 Join Earn Ads Pro Bot and start earning dollars by watching ads!\n\n💰 Earn $0.0069 per ad\n🔥 Multi-Level Referral System:\n📈 Level 1: 10% Commission\n📈 Level 2: 5% Commission\n📈 Level 3: 2% Commission\n📈 Level 4: 1% Commission\n\n🎯 Minimum withdrawal: $10\n💳 Withdraw via TRC20 USDT or Bkash\n\nJoin now: ${referralLink}`
    );
    window.open(`https://t.me/share/url?url=${referralLink}&text=${message}`, '_blank');
  };

  return (
    <div className="tab-content">
      <div className="bg-dark-card rounded-xl p-6 mb-6 shadow-lg">
        <h3 className="text-lg font-bold mb-4 flex items-center">
          <i className="fas fa-handshake text-green-primary mr-2"></i>Invite Friends
        </h3>
        
        <div className="text-center mb-6">
          <div className="bg-gradient-to-r from-green-500 to-blue-500 rounded-xl p-6 mb-4">
            <h4 className="text-xl font-bold mb-2">🔥 Multi-Level Commission</h4>
            <p className="text-sm opacity-90">Lifetime earnings from 4 levels!</p>
          </div>
          
          <div className="bg-dark-input rounded-lg p-4 mb-4">
            <p className="text-sm text-gray-400 mb-2">Your Referral Link:</p>
            <div className="flex items-center">
              <input
                type="text"
                value={referralLink}
                className="flex-1 bg-transparent text-sm p-2 border border-gray-600 rounded-l-lg text-white"
                readOnly
                data-testid="referral-link"
              />
              <button
                onClick={copyReferralLink}
                className="bg-green-primary hover:bg-green-hover px-4 py-2 rounded-r-lg transition-colors"
                data-testid="copy-referral-link"
              >
                {copySuccess ? (
                  <i className="fas fa-check text-white"></i>
                ) : (
                  <i className="fas fa-copy text-white"></i>
                )}
              </button>
            </div>
          </div>
          
          <button
            onClick={shareOnTelegram}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
            data-testid="share-telegram"
          >
            <i className="fab fa-telegram mr-2"></i>Share on Telegram
          </button>
        </div>
        
        {/* Multi-Level Stats */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-dark-input rounded-lg p-3">
            <div className="text-center">
              <p className="text-lg font-bold text-green-primary">Level 1 (10%)</p>
              <p className="text-sm text-gray-400">{userData.levelReferrals?.level1 || 0} refs</p>
              <p className="text-xs text-green-primary">{formatDollarAmount(userData.levelEarnings?.level1 || 0, 2)}</p>
            </div>
          </div>
          <div className="bg-dark-input rounded-lg p-3">
            <div className="text-center">
              <p className="text-lg font-bold text-blue-500">Level 2 (5%)</p>
              <p className="text-sm text-gray-400">{userData.levelReferrals?.level2 || 0} refs</p>
              <p className="text-xs text-green-primary">{formatDollarAmount(userData.levelEarnings?.level2 || 0, 2)}</p>
            </div>
          </div>
          <div className="bg-dark-input rounded-lg p-3">
            <div className="text-center">
              <p className="text-lg font-bold text-yellow-500">Level 3 (2%)</p>
              <p className="text-sm text-gray-400">{userData.levelReferrals?.level3 || 0} refs</p>
              <p className="text-xs text-green-primary">{formatDollarAmount(userData.levelEarnings?.level3 || 0, 2)}</p>
            </div>
          </div>
          <div className="bg-dark-input rounded-lg p-3">
            <div className="text-center">
              <p className="text-lg font-bold text-orange-500">Level 4 (1%)</p>
              <p className="text-sm text-gray-400">{userData.levelReferrals?.level4 || 0} refs</p>
              <p className="text-xs text-green-primary">{formatDollarAmount(userData.levelEarnings?.level4 || 0, 2)}</p>
            </div>
          </div>
        </div>
        
        {/* Total Stats */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center p-4 bg-gradient-to-r from-green-600 to-green-500 rounded-lg">
            <p className="text-2xl font-bold text-white" data-testid="referral-count">
              {userData.referralCount}
            </p>
            <p className="text-sm text-white opacity-90">Total Referrals</p>
          </div>
          <div className="text-center p-4 bg-gradient-to-r from-blue-600 to-blue-500 rounded-lg">
            <p className="text-2xl font-bold text-white" data-testid="referral-earnings">
              {formatDollarAmount(userData.referralEarnings, 2)}
            </p>
            <p className="text-sm text-white opacity-90">Total Commission</p>
          </div>
        </div>

        {/* Commission Structure */}
        <div className="mb-4">
          <h4 className="font-bold mb-3 text-center">🔥 Multi-Level Commission Structure</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 bg-gradient-to-r from-green-600 to-green-500 rounded-lg text-white">
              <div className="flex items-center">
                <i className="fas fa-star text-yellow-300 mr-3"></i>
                <span className="font-medium">Level 1</span>
              </div>
              <span className="font-bold">10% Commission</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-600 to-blue-500 rounded-lg text-white">
              <div className="flex items-center">
                <i className="fas fa-users text-blue-200 mr-3"></i>
                <span className="font-medium">Level 2</span>
              </div>
              <span className="font-bold">5% Commission</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gradient-to-r from-yellow-600 to-yellow-500 rounded-lg text-white">
              <div className="flex items-center">
                <i className="fas fa-network-wired text-yellow-200 mr-3"></i>
                <span className="font-medium">Level 3</span>
              </div>
              <span className="font-bold">2% Commission</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gradient-to-r from-orange-600 to-orange-500 rounded-lg text-white">
              <div className="flex items-center">
                <i className="fas fa-sitemap text-orange-200 mr-3"></i>
                <span className="font-medium">Level 4</span>
              </div>
              <span className="font-bold">1% Commission</span>
            </div>
          </div>
          
          <div className="mt-4 p-4 bg-dark-input rounded-lg border border-green-primary">
            <div className="flex items-center justify-center mb-2">
              <i className="fas fa-infinity text-green-primary mr-2"></i>
              <span className="font-bold text-green-primary">LIFETIME COMMISSION</span>
            </div>
            <p className="text-sm text-gray-400 text-center">
              Earn commission from all levels forever!
            </p>
          </div>
        </div>

        {/* Recent Referrals */}
        <h4 className="font-bold mb-3">Recent Referrals</h4>
        <div className="space-y-2">
          {recentReferrals.length > 0 ? (
            recentReferrals.map((referral, index) => (
              <div
                key={index}
                className="flex justify-between items-center p-3 bg-dark-input rounded-lg"
                data-testid={`referral-${index}`}
              >
                <div>
                  <p className="font-medium">{referral.username}</p>
                  <p className="text-xs text-gray-400">{referral.joinedDate}</p>
                </div>
                <span className="text-green-primary font-bold">
                  +{formatDollarAmount(referral.earnings, 2)}
                </span>
              </div>
            ))
          ) : (
            <div className="text-center p-6 bg-dark-input rounded-lg">
              <i className="fas fa-user-plus text-gray-500 text-3xl mb-3"></i>
              <p className="text-gray-400">No referrals yet</p>
              <p className="text-sm text-gray-500">Share your link to start earning!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
