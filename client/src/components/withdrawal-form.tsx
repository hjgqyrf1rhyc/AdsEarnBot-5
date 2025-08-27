import { useState } from "react";
import { UserData } from "@/lib/storage";
import { validateTRC20Address, validateBkashPhone, formatDollarAmount } from "@/lib/validation";
import { APP_CONFIG, PAYMENT_METHODS } from "@/lib/constants";

interface WithdrawalFormProps {
  userData: UserData;
  onWithdrawal: (amount: number) => void;
}

export default function WithdrawalForm({ userData, onWithdrawal }: WithdrawalFormProps) {
  const [amount, setAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_METHODS.TRC20);
  const [trc20Address, setTrc20Address] = useState<string>('');
  const [bkashPhone, setBkashPhone] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [statusType, setStatusType] = useState<'success' | 'error' | ''>('');

  const showStatus = (message: string, type: 'success' | 'error') => {
    setStatusMessage(message);
    setStatusType(type);
    setTimeout(() => {
      setStatusMessage('');
      setStatusType('');
    }, 5000);
  };

  const sendWithdrawRequestToAdmin = async (message: string) => {
    const telegramUserName = "@exampleUser"; // This should come from Telegram Web App
    const fullMessage = `${message}\nFrom: ${telegramUserName}`;
    
    try {
      const response = await fetch(
        `https://api.telegram.org/bot${APP_CONFIG.BOT_TOKEN}/sendMessage?chat_id=${APP_CONFIG.ADMIN_USER_ID}&text=${encodeURIComponent(fullMessage)}`
      );
      const data = await response.json();
      
      if (!data.ok) {
        throw new Error('Failed to send request to admin');
      }
    } catch (error) {
      console.error('Error sending withdrawal request:', error);
      throw error;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const withdrawAmount = parseFloat(amount);

      // Validation
      if (isNaN(withdrawAmount) || withdrawAmount < APP_CONFIG.MIN_WITHDRAW_DOLLARS) {
        showStatus(`Minimum withdrawal amount is ${formatDollarAmount(APP_CONFIG.MIN_WITHDRAW_DOLLARS, 2)}.`, 'error');
        return;
      }

      if (withdrawAmount > userData.earnedDollars) {
        showStatus(`Insufficient balance. You have ${formatDollarAmount(userData.earnedDollars)}.`, 'error');
        return;
      }

      let paymentDetails: string;
      if (paymentMethod === PAYMENT_METHODS.TRC20) {
        if (!validateTRC20Address(trc20Address)) {
          showStatus('Please enter a valid TRC20 address (starts with T, 34 characters).', 'error');
          return;
        }
        paymentDetails = `TRC20 Address: ${trc20Address}`;
      } else {
        if (!validateBkashPhone(bkashPhone)) {
          showStatus('Please enter a valid Bkash phone number (01XXXXXXXXX).', 'error');
          return;
        }
        paymentDetails = `Bkash Phone: ${bkashPhone}`;
      }

      // Process withdrawal
      onWithdrawal(withdrawAmount);

      // Send request to admin
      const message = `Withdrawal Request:\nAmount: ${formatDollarAmount(withdrawAmount, 2)}\nMethod: ${paymentMethod}\n${paymentDetails}\nRemaining Balance: ${formatDollarAmount(userData.earnedDollars - withdrawAmount)}`;
      
      await sendWithdrawRequestToAdmin(message);

      showStatus('Withdrawal request submitted successfully! You will receive payment within 24 hours.', 'success');
      
      // Reset form
      setAmount('');
      setTrc20Address('');
      setBkashPhone('');
    } catch (error) {
      showStatus('Failed to submit withdrawal request. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-dark-card rounded-xl p-6 mb-6 shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold flex items-center">
          <i className="fas fa-money-bill-wave text-green-primary mr-2"></i>Withdraw Earnings
        </h3>
        <span className="text-sm text-gray-400">
          Min: {formatDollarAmount(APP_CONFIG.MIN_WITHDRAW_DOLLARS, 2)}
        </span>
      </div>
      
      <form onSubmit={handleSubmit} data-testid="withdrawal-form">
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Amount to Withdraw</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">$</span>
            <input
              type="number"
              step="0.01"
              min={APP_CONFIG.MIN_WITHDRAW_DOLLARS}
              max={userData.earnedDollars}
              placeholder="10.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full pl-8 pr-4 py-3 bg-dark-input border border-gray-600 rounded-lg text-white focus:border-green-primary focus:outline-none transition-colors"
              data-testid="withdraw-amount"
              required
            />
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Available: {formatDollarAmount(userData.earnedDollars)}
          </p>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Payment Method</label>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="w-full p-3 bg-dark-input border border-gray-600 rounded-lg text-white focus:border-green-primary focus:outline-none transition-colors"
            data-testid="payment-method"
          >
            <option value={PAYMENT_METHODS.TRC20}>TRC20 USDT</option>
            <option value={PAYMENT_METHODS.BKASH}>Bkash</option>
          </select>
        </div>

        {paymentMethod === PAYMENT_METHODS.TRC20 ? (
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">TRC20 USDT Address</label>
            <input
              type="text"
              placeholder="TRX1234567890abcdef..."
              value={trc20Address}
              onChange={(e) => setTrc20Address(e.target.value)}
              className="w-full p-3 bg-dark-input border border-gray-600 rounded-lg text-white focus:border-green-primary focus:outline-none transition-colors"
              data-testid="trc20-address"
              required
            />
            <p className="text-xs text-gray-400 mt-1">
              Make sure your address is correct. Transactions cannot be reversed.
            </p>
          </div>
        ) : (
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Bkash Phone Number</label>
            <input
              type="tel"
              placeholder="01XXXXXXXXX"
              value={bkashPhone}
              onChange={(e) => setBkashPhone(e.target.value)}
              className="w-full p-3 bg-dark-input border border-gray-600 rounded-lg text-white focus:border-green-primary focus:outline-none transition-colors"
              data-testid="bkash-phone"
              required
            />
            <p className="text-xs text-gray-400 mt-1">
              Enter your Bkash registered phone number.
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-green-primary hover:bg-green-hover text-white font-bold py-4 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          data-testid="submit-withdrawal"
        >
          <i className="fas fa-paper-plane mr-2"></i>
          {isSubmitting ? 'Submitting...' : 'Submit Withdrawal Request'}
        </button>
      </form>

      {statusMessage && (
        <div
          className={`mt-4 text-center text-sm ${
            statusType === 'success' ? 'text-green-400' : 'text-red-400'
          }`}
          data-testid="withdrawal-status"
        >
          {statusMessage}
        </div>
      )}
    </div>
  );
}
