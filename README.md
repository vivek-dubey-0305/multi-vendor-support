# VendorHub (`multi-vendor-support`)

**Tagline:** *Discover. Book. Enjoy.*

VendorHub is a production-ready, two-role (**USER** and **VENDOR**) vendor discovery and booking platform built with React Native CLI (TypeScript) and a Node.js / Express / TypeScript / MongoDB Atlas REST API.

## Repository Structure

```text
multi-vendor-support/
├── apps/
│   └── mobile/          # React Native CLI (TypeScript) mobile application
├── backend/             # Node.js + Express + TypeScript REST API
├── .gitignore
└── README.md
```

## Development Phases

- **Phase 1 (Current):** Project scaffolding, React Native CLI initialization, required dependencies, modular `apps/mobile` and `backend` folder structures, `.gitignore`, and `.env.example`.
- **Phase 2:** Backend implementation (MongoDB Atlas models, Resend Email OTP, JWT rotation & RBAC, Cloudinary signed uploads, Booking & Review APIs, tests).
- **Phase 3:** Full Mobile UI/UX and end-to-end backend integration for both USER and VENDOR roles.

## Quick Start (Phase 1)

### 1. Mobile (`apps/mobile`)
```bash
cd apps/mobile
cp .env.example .env
npm install
npm start
# In another terminal:
npm run android
```

### 2. Backend (`backend`)
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
