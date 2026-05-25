# Hupilo Mobile App – Setup Guide

> Offline-First Economic Memory System for Informal Traders  
> React Native + TypeScript + Expo

---

## 📋 Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | ≥ 18.x | https://nodejs.org |
| npm / yarn | ≥ 9.x | bundled with Node |
| Expo CLI | latest | `npm i -g expo-cli` |
| EAS CLI | latest | `npm i -g eas-cli` |
| Android Studio | latest | For Android emulator |
| Xcode | ≥ 15 | For iOS simulator (macOS only) |

---

## 🚀 Quick Start

```bash
# 1. Create a new Expo project
npx create-expo-app HupiloApp --template blank-typescript
cd HupiloApp

# 2. Copy the project files
cp App.tsx HupiloApp/
cp package.json HupiloApp/
cp tsconfig.json HupiloApp/
cp app.json HupiloApp/
cp babel.config.js HupiloApp/
cp -r src/ HupiloApp/src/

# 3. Install dependencies
npm install

# 4. Install Expo-specific packages
npx expo install \
  expo-linear-gradient \
  expo-splash-screen \
  expo-font \
  expo-system-ui \
  @react-native-async-storage/async-storage \
  react-native-svg \
  react-native-safe-area-context \
  react-native-screens

# 5. Start the development server
npx expo start

# Then press:
#   a  → open on Android emulator
#   i  → open on iOS simulator
#   w  → open in web browser
#   s  → scan QR code with Expo Go app
```

---

## 📁 Project Structure

```
HupiloApp/
├── App.tsx                    ← Main entry (single-file app)
├── app.json                   ← Expo configuration
├── package.json               ← Dependencies
├── tsconfig.json              ← TypeScript config
├── babel.config.js            ← Babel config
├── .eslintrc.js               ← ESLint rules
│
├── assets/
│   ├── icon.png               ← App icon (1024×1024)
│   ├── splash.png             ← Splash screen
│   ├── adaptive-icon.png      ← Android adaptive icon
│   └── favicon.png            ← Web favicon
│
└── src/
    ├── constants/
    │   └── theme.ts           ← Design tokens, colors, spacing
    ├── hooks/
    │   ├── useAppData.ts      ← State management + persistence
    │   └── useToast.ts        ← Toast notifications
    └── utils/
        ├── storage.ts         ← AsyncStorage helpers
        └── formatters.ts      ← Currency, date, text formatting
```

---

## 📱 Screens & Navigation

| Screen | Route | Description |
|--------|-------|-------------|
| Splash | `splash` | Animated logo on first launch |
| Onboarding | `onboarding` | 3-slide intro carousel |
| PIN Lock | `pin` | 4-digit PIN entry (demo: 1234) |
| **Dashboard** | `home` | Overview, quick actions, transactions |
| Global Search | `search` | Search across customers/debts/stock |
| Debts List | `debts` | All debts with filter chips |
| Debt Detail | `debtDetail` | Full debt info + settle/pay |
| Add Debt | `addDebt` | Create new debt |
| Partial Payment | `partialPayment` | Pay portion of a debt |
| Add Payment | `addPayment` | Record general payment |
| **Stock List** | `stock` | Inventory with low-stock alerts |
| Stock Detail | `stockDetail` | Item info + stock in/out |
| Add/Edit Stock | `addStock` / `editStock` | Create or update stock item |
| **Customers** | `customers` | Customer list with credit scores |
| Customer Detail | `customerDetail` | Profile, debts, payments, history |
| Add/Edit Customer | `addCustomer` / `editCustomer` | Customer form |
| Credit Breakdown | `creditBreakdown` | Score gauge + factor analysis |
| **Reports** | `reports` | Charts, top customers, summaries |
| Transaction Ledger | `ledger` | Complete transaction history |
| Notifications | `notifications` | Overdue alerts, low stock, reminders |
| **More** | `more` | Settings hub |
| Settings | `settings` | Business name, currency, PIN, etc. |
| Language | `language` | English / Shona / Ndebele |
| Reminders | `reminders` | Add and toggle payment reminders |
| Backup | `backup` | Local backup and restore |
| Export Data | `export` | CSV / PDF / Excel export |
| Help & FAQ | `help` | Collapsible FAQ + contact |
| About | `about` | App version and info |

---

## 🔧 Key Technical Decisions

### Offline-First
All data lives in `AsyncStorage` (device). The `useAppData` hook auto-saves on every state change. No internet required.

### Responsive Layout
- Uses `Dimensions.get('window')` + `useWindowDimensions` for live sizing
- All measurements go through `scale()` (width-based) and `fs()` (font size)
- Safe areas handled via `SafeAreaView` on all screens
- Tested on 360dp (small Android), 390dp (iPhone), 428dp (Pro Max), 600dp+ (tablets)

### TypeScript
- Strict mode enabled
- All data types defined in `src/hooks/useAppData.ts`
- All component props have explicit interfaces
- No `any` types except in external boundaries

### Single-File Architecture (App.tsx)
For easier copying and sharing, all screens and components are in one file. The `src/` folder contains the refactored, production-ready version with separation of concerns.

---

## 🏗️ Building for Production

```bash
# Install EAS CLI
npm install -g eas-cli
eas login

# Configure your project
eas build:configure

# Build for Android (APK for sideloading)
eas build --platform android --profile preview

# Build for Android (AAB for Play Store)
eas build --platform android --profile production

# Build for iOS
eas build --platform ios --profile production

# Submit to stores
eas submit --platform android
eas submit --platform ios
```

---

## 🎨 Design System

| Token | Value | Usage |
|-------|-------|-------|
| `Colors.g1` | `#1B4332` | Primary — buttons, headers |
| `Colors.g2` | `#2D6A4F` | Secondary green |
| `Colors.g3` | `#52B788` | Accent — links, highlights |
| `Colors.orange` | `#F4A261` | Warnings, stock alerts |
| `Colors.red` | `#E63946` | Errors, overdue, danger |
| `Colors.bg` | `#F2F6F3` | Screen backgrounds |
| `Colors.card` | `#FFFFFF` | Card backgrounds |

Font: **System font** (SF Pro on iOS, Roboto on Android) — no external font loading required in production.

---

## 📞 Support

- WhatsApp: Coming soon  
- Email: support@hupilo.app  
- Docs: https://docs.hupilo.app  

---

*Hupilo — Your business. Remembered.*
