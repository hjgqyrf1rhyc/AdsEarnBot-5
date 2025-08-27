# Overview

This is an Ad Reward System web application built as a Telegram Web App (TWA) that allows users to earn money by watching advertisements. The system features a gamified experience with daily login bonuses, referral programs, task completion, leaderboards, and withdrawal functionality. Users can earn $0.0069 per ad watched and withdraw funds via TRC20 USDT or Bkash when they reach the minimum threshold of $10.

# User Preferences

Preferred communication style: Simple, everyday language.

# Recent Changes

- Fixed database connection issues by creating PostgreSQL database and pushing schema
- Resolved TypeScript errors throughout the codebase for proper compilation
- Implemented dynamic referral link generation using actual user telegram IDs instead of hardcoded values
- Added multi-level commission system (10%, 5%, 2%, 1%) with backend referral tracking logic
- Updated database schema to include referredBy field for tracking referral relationships
- **Integrated Telegram Bot API with webhook support for handling /start commands and referral tracking**
- **Added real-time referral counting when users start the bot through referral links**
- **Implemented automatic user creation and referral processing via Telegram Bot**
- **Made application deployment-ready for any hosting platform with flexible webhook and URL configuration**
- **Added auto-detection for popular hosting platforms (Vercel, Railway, Render, Netlify, Heroku, Replit)**
- **Created comprehensive deployment guide and environment variables template**
- **Implemented automatic bot initialization in production environment**
- **Added deployment status check endpoint (/api/status) for health monitoring**
- **Enhanced toast notification system with Bengali success messages for start button clicks**
- **FIXED AUTHENTICATION SYSTEM: Completely resolved new user authentication issues (August 27, 2025)**
  - Fixed session cookie configuration with proper trust proxy and CORS settings
  - Added credentials: 'include' to all API requests for proper session handling
  - Corrected query client configuration to handle 401 responses gracefully
  - Fixed balance calculation to include both earnedDollars and referralEarnings
  - Resolved authentication redirect issues after successful login
  - All query keys properly synchronized across components
  - Authentication now works seamlessly for both new and existing users

# System Architecture

## Frontend Architecture
The client is built using **React 18** with **TypeScript** and **Vite** as the build tool. The UI uses **shadcn/ui** components built on top of **Radix UI** primitives with **Tailwind CSS** for styling. The application follows a component-based architecture with:
- React Router via **wouter** for client-side routing
- **TanStack Query** for server state management
- Local storage-based persistence for user data
- Dark theme implementation

## Backend Architecture
The server uses **Express.js** with **TypeScript** in ESM mode. The architecture includes:
- Modular route registration system
- In-memory storage implementation with interface-based design
- Development middleware for logging and error handling
- Vite integration for development with HMR support

## Component Structure
The frontend is organized into several key components:
- `AdRewardSystem` - Main application container
- `TabNavigation` - Navigation between different sections
- Content components (`DashboardContent`, `TasksContent`, `ReferralContent`, `LeaderboardContent`)
- `WithdrawalForm` - Handles withdrawal requests
- shadcn/ui components for consistent UI elements

## Data Storage Solutions
Currently implements an **in-memory storage pattern** with:
- `IStorage` interface defining CRUD operations
- `MemStorage` class implementing the interface
- **Drizzle ORM** configured for PostgreSQL with schema definitions
- Local storage for client-side user data persistence
- Database migration support via drizzle-kit

## State Management
- **Local component state** with React hooks
- **TanStack Query** for server state synchronization
- **Local storage wrapper** (`StorageManager`) for persistent user data
- Context-based theme management

## External Dependencies

### Database
- **Neon Database** (@neondatabase/serverless) - Serverless PostgreSQL database
- **Drizzle ORM** - Type-safe database toolkit
- **connect-pg-simple** - PostgreSQL session store

### UI Framework
- **Radix UI** - Unstyled, accessible UI primitives
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Pre-built component library
- **Lucide React** - Icon library
- **Font Awesome** - Additional icons via CDN

### Ad Integration
- External ad script from whephiwums.com with zone ID 9613601
- Promise-based ad display system

### Telegram Integration
- **Telegram Bot API** for withdrawal notifications
- Bot token and admin user ID configured
- Designed as a Telegram Web App

### Development Tools
- **Vite** - Build tool and development server
- **TypeScript** - Type safety
- **ESLint** and **Prettier** - Code quality
- **Replit** - Development environment integration

### Payment Processing
- **TRC20 USDT** validation for cryptocurrency withdrawals
- **Bkash** phone number validation for mobile money
- Manual withdrawal processing via Telegram bot notifications

### Forms and Validation
- **React Hook Form** with **Hookform Resolvers**
- **Zod** - Schema validation
- **drizzle-zod** - Database schema to Zod schema conversion

The application is designed to run in both development and production environments, with specific configurations for Replit deployment and Telegram Web App integration.