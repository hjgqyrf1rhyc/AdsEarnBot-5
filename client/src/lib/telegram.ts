// Telegram Web App Types
export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
  photo_url?: string;
}

export interface TelegramWebApp {
  initData: string;
  initDataUnsafe: {
    query_id?: string;
    user?: TelegramUser;
    auth_date?: number;
    hash?: string;
  };
  version: string;
  platform: string;
  colorScheme: 'light' | 'dark';
  themeParams: any;
  isExpanded: boolean;
  viewportHeight: number;
  viewportStableHeight: number;
  headerColor: string;
  backgroundColor: string;
  isClosingConfirmationEnabled: boolean;
  ready: () => void;
  expand: () => void;
  close: () => void;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}

export class TelegramAuth {
  private static webApp: TelegramWebApp | null = null;

  static init(): TelegramWebApp | null {
    if (typeof window === 'undefined') return null;
    
    this.webApp = window.Telegram?.WebApp || null;
    if (this.webApp) {
      this.webApp.ready();
      this.webApp.expand();
    }
    
    return this.webApp;
  }

  static getUser(): TelegramUser | null {
    if (!this.webApp || !this.webApp.initDataUnsafe.user) {
      return null;
    }
    return this.webApp.initDataUnsafe.user;
  }

  static getInitData(): string {
    if (!this.webApp) return '';
    return this.webApp.initData || '';
  }

  static isAuthenticated(): boolean {
    const user = this.getUser();
    return user !== null && user.id !== undefined;
  }

  static getUserDisplayName(): string {
    const user = this.getUser();
    if (!user) return 'Guest';
    
    if (user.username) return `@${user.username}`;
    if (user.first_name && user.last_name) return `${user.first_name} ${user.last_name}`;
    if (user.first_name) return user.first_name;
    return `User ${user.id}`;
  }

  static close() {
    if (this.webApp) {
      this.webApp.close();
    }
  }
}