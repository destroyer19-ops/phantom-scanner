# Phantom Check-In (`phantom-scanner`)

Event check-in, walk-in registration, and live attendance analytics app built with **Expo (SDK 58)**, **Expo Router**, **NativeWind**, and **TypeScript**, supporting both **Mobile (iOS/Android)** and **Web**.

---

## Features

- **QR Code Check-In**: Live camera scanner (`expo-camera`) with manual ticket-code fallback, duplicate check-in prevention, and 1-tap walk-in registration for unknown codes.
- **Walk-In Registration**: Fast on-site registration for **General** and **VIP** guests with automatic duplicate checks and immediate check-in.
- **Attendee Lookup**: Virtualized (`FlatList`) searchable guest list with status filters (`All`, `Checked In`, `Pending`, `Walk-Ins`) and 1-tap manual check-in.
- **Attendance Analytics**: Live turnout metrics, category breakdown, hourly check-in chart, recent check-ins, and **CSV export** (file download on Web, share sheet on Mobile).
- **Role-Based Access Control**:
  - `organizer`: Full access + CSV export + in-app Team Access management.
  - `checkin_staff`: QR scan, walk-in registration, attendee lookup, and live stats.
  - `viewer`: Read-only attendee list and analytics dashboard.
- **Persistent Sessions**: 24-hour Bearer token persisted via `AsyncStorage` across mobile restarts and web refreshes.
- **Demo Mode**: Automatically enabled when `EXPO_PUBLIC_API_URL` is not set.

---

## Project Structure

```text
src/
├── app/
│   ├── _layout.tsx            # Root stack + AppProvider
│   ├── index.tsx              # Welcome / entry screen
│   ├── sign-in.tsx            # Staff email sign-in
│   ├── verify-code.tsx        # 6-digit OTP verification
│   └── (tabs)/
│       ├── _layout.tsx        # Role-aware tab navigator
│       ├── scan.tsx           # QR scanner + manual check-in
│       ├── register.tsx       # Walk-in registration (General & VIP)
│       ├── attendees.tsx      # Searchable attendee list
│       └── analytics.tsx      # Live stats, CSV export & team management
├── components/ui/             # Shared buttons, inputs, banners & containers
├── context/app-context.tsx    # Auth session & synced attendee state
├── services/api.ts            # PHP API client + Demo Mode fallback
└── types/checkin.ts           # Shared TypeScript models
```

---

## Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   Set `EXPO_PUBLIC_API_URL` to your PHP API base URL (e.g. `https://api.sociallyspeakingtribe.org`), or leave it blank to run in Demo Mode.

3. **Start Expo**
   ```bash
   npx expo start -c
   ```
   - Scan the QR code with **Expo Go** on iOS/Android.
   - Press `w` to open the **Web** app in your browser.

---

## Deployment

### Web (Vercel)
[vercel.json](./vercel.json) is preconfigured (`npx expo export --platform web` → `dist/`).
- Set `EXPO_PUBLIC_API_URL` in Vercel **Environment Variables** and deploy:
  ```bash
  npx vercel --prod
  ```

### Android APK (EAS Build)
[eas.json](./eas.json) includes a `preview` profile configured to output a standalone `.apk`:
```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
```
