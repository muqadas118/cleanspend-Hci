# ClearSpend — Personal Expense Tracker & Monthly Budget Planner

**HCI Design Project (Topic #15)**  
**Student:** Muqadas Rehman  
**Roll Number:** `fa24b1-cs-091`  

ClearSpend is a cross-platform personal finance website (12 connected pages) and companion React Native (Expo) mobile app (13 connected screens) designed with a bespoke **Warm Ledger** editorial interface (warm off-white stone `#F6F5F0`, deep forest green `#14532D`, burnt terracotta `#C2591A`, charcoal ink `#1A1D1A`)—strictly free of generic purple/blue gradients.

---

## Live Deployed Links (GitHub Pages)
- **Website (12 Connected Pages):** https://muqadas118.github.io/clearspend-hci/
- **Companion Mobile App (Interactive Web Build):** https://muqadas118.github.io/clearspend-hci/app/

---

## Repository Structure
- [`website/`](./website) — Complete standalone HTML5, CSS3, and Vanilla JavaScript website (12 pages, offline-first `localStorage` auth & data, custom offline SVG charts). Open `website/index.html` directly in any browser.
- [`mobile-app/`](./mobile-app) — Complete React Native + Expo SDK 58 mobile app (13 screens + Planning Hub, `AsyncStorage` offline phone persistence, `react-native-svg` charts, `eas.json` Android APK preview config).
- [`docs/`](./docs) — Production static deployment bundle published via GitHub Pages (`/` serves the Website; `/app/` serves the Mobile App).
- [`report/prompt-log.md`](./report/prompt-log.md) — Chronological 18-prompt Vibe Coding log.

---

## Running Locally

### Website
Simply double-click `website/index.html` in any browser (zero build steps required).

### Mobile App (Phone via Expo Go, Android APK, or Web Preview)
```bash
cd mobile-app
npm install

# Run in browser (interactive phone preview)
npm run web

# Run on your Android/iOS phone via Expo Go (scan QR code)
npx expo start

# Build an installable Android APK via Expo EAS
npx eas-cli build -p android --profile preview
```
