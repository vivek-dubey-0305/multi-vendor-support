# VendorHub (`multi-vendor-support`)

**Discover. Book. Enjoy.**

VendorHub is a two-role (**USER** and **VENDOR**) vendor discovery and booking mobile application built with **React Native CLI (TypeScript)** and a **Node.js / Express / TypeScript / MongoDB Atlas** REST API.

---

## Key Features

- **Passwordless Email OTP Authentication (Resend)**:
  - 6-digit numeric OTP, 5-minute expiration, 60-second resend cooldown, max 5 attempts, HMAC-SHA256 hashed in MongoDB.
  - JWT access & refresh tokens with rotation, revocation, and secure device storage via `react-native-keychain`.
- **Strict Role-Based Access Control (RBAC)**:
  - Server-enforced `USER` and `VENDOR` separation (`authenticateToken`, `requireRole`).
- **User Experience (`USER`)**:
  - Vendor discovery with debounced search, location filter, category chips, sorting, pagination, and loading/empty/error states.
  - Vendor details with cover banner, logo, verified badge, 12-hour operating hours, services, and customer reviews.
  - Booking workflow with live backend-validated time slots, required service address, optional notes, and atomic slot-conflict prevention.
  - Booking history with cancellation (`PENDING` / `ACCEPTED`) and review submission (`COMPLETED`).
- **Vendor Experience (`VENDOR`)**:
  - Vendor profile dashboard with Cloudinary-hosted logo & cover uploads, business info editor, services CRUD, and dynamic **Edit Hours** availability.
  - Customer reviews dashboard with average rating and 5★–1★ distribution bars.
  - Booking requests management with customer address/notes inspection and `Accept` / `Reject` / `Mark Completed` actions.

---

## Repository Structure

```text
multi-vendor-support/
├── apps/
│   └── mobile/                 # React Native CLI (TypeScript) mobile app
│       ├── android/            # Native Android project
│       ├── ios/                # Native iOS project
│       ├── src/
│       │   ├── assets/         # App icons & static assets
│       │   ├── components/     # Reusable UI components
│       │   ├── hooks/          # Custom React hooks (useDebounce)
│       │   ├── navigation/     # Auth, User, and Vendor navigators
│       │   ├── screens/        # auth/, user/, vendor/ screens
│       │   ├── services/       # Axios client, refresh interceptor, Cloudinary upload
│       │   ├── store/          # Redux Toolkit store & auth/notification slice
│       │   ├── theme/          # Light/dark colors, typography, responsive scaling
│       │   ├── types/          # Shared TypeScript interfaces
│       │   ├── utils/          # Keychain storage, 12h time formatters
│       │   └── validation/     # Zod form validation schemas
│       └── .env.example
├── backend/                    # Node.js + Express + TypeScript REST API
│   ├── src/
│   │   ├── config/             # Env loader, MongoDB Atlas, Cloudinary config
│   │   ├── controllers/        # Thin HTTP request handlers
│   │   ├── jobs/               # Database seed script (seed.ts)
│   │   ├── middleware/         # JWT auth, RBAC, Zod validation, rate limit, sanitization
│   │   ├── models/             # Mongoose schemas (User, Vendor, Otp, Session, Booking, Review)
│   │   ├── routes/             # Versioned /api/v1/* routes
│   │   ├── services/           # Business logic
│   │   ├── templates/          # Resend OTP email HTML/text templates
│   │   ├── types/              # Shared backend types
│   │   ├── utils/              # Crypto helpers & AppError
│   │   ├── validators/         # Zod request schemas
│   │   ├── app.ts              # Express app setup
│   │   └── server.ts           # Server entrypoint
│   ├── tests/                  # Automated security & RBAC tests
│   └── .env.example
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** `>= 20` and **npm**
- **MongoDB Atlas** cluster (with your IP / `0.0.0.0/0` allowed in Network Access)
- **Resend** account & API key (for sending email OTPs)
- **Cloudinary** account (for user avatars, vendor logos, and cover banners)
- **Android Studio** + Android SDK + `adb` (use Android Studio's bundled JBR / JDK 17–21 for Gradle builds)
- *(Optional for iOS)* macOS with Xcode and CocoaPods

---

## Environment Configuration

### 1. Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and fill in your credentials:

```bash
cd backend
cp .env.example .env
```

| Variable | Description | Example / Notes |
| --- | --- | --- |
| `NODE_ENV` | Runtime environment | `development` or `production` |
| `PORT` | HTTP port | `5000` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:8081` (or `*` for mobile APIs) |
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://user:pass@cluster.mongodb.net/vendorhub?...` |
| `JWT_ACCESS_SECRET` | Secret for signing access tokens | Required in production (64-char hex) |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens | Required in production (64-char hex) |
| `JWT_ACCESS_EXPIRES_IN` | Access token lifetime | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifetime | `30d` |
| `OTP_HMAC_SECRET` | Secret for hashing 6-digit OTPs | Required in production (64-char hex) |
| `RESEND_API_KEY` | Resend SDK API key | `re_...` |
| `RESEND_FROM_EMAIL` | Verified sender email | `VendorHub <onboarding@resend.dev>` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | From Cloudinary dashboard |
| `CLOUDINARY_API_KEY` | Cloudinary API key | From Cloudinary dashboard |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret (backend-only) | Never expose in mobile app |

Generate strong secrets for `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `OTP_HMAC_SECRET`:

```bash
node -e "const c=require('crypto'); ['JWT_ACCESS_SECRET','JWT_REFRESH_SECRET','OTP_HMAC_SECRET'].forEach(k=>console.log(k+'='+c.randomBytes(32).toString('hex')))"
```

### 2. Mobile (`apps/mobile/.env`)

Copy `apps/mobile/.env.example` to `apps/mobile/.env` (contains **non-secret** public configuration only):

```bash
cd apps/mobile
cp .env.example .env
```

| Variable | Description | Notes |
| --- | --- | --- |
| `API_BASE_URL` | Backend REST API base URL | `http://10.0.2.2:5000/api/v1` (emulator) or `http://127.0.0.1:5000/api/v1` (USB with `adb reverse`) |
| `CLOUDINARY_CLOUD_NAME` | Public Cloudinary cloud name | Matches backend `CLOUDINARY_CLOUD_NAME` |

> **Note:** When building a standalone APK for a live backend, set `API_BASE_URL` in `apps/mobile/src/services/api.ts` to your deployed `https://<your-backend-domain>/api/v1`.

---

## Local Setup & Running

### 1. Start the Backend

```bash
cd backend
npm install
# Optional: seed 4 sample vendors with Cloudinary images & reviews
npx tsx src/jobs/seed.ts
npm run dev
```

Verify the server is running:
- `GET http://localhost:5000/api/v1/health` → `200 OK`

### 2. Run the Mobile App (Android)

1. Connect an Android device via USB (with **USB Debugging** and **Install via USB** enabled) or start an Android Emulator.
2. Forward backend & Metro ports (for physical USB devices):
   ```bash
   adb reverse tcp:5000 tcp:5000
   adb reverse tcp:8081 tcp:8081
   ```
3. Start Metro bundler:
   ```bash
   cd apps/mobile
   npm install
   npx react-native start --reset-cache
   ```
4. Build and install the debug APK (in a new terminal, pointing `JAVA_HOME` to Android Studio's JBR if your system JDK is newer than 21):
   ```bat
   cd apps/mobile\android
   set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
   gradlew.bat installDebug
   ```

*(iOS on macOS: `cd apps/mobile/ios && bundle install && bundle exec pod install && cd .. && npx react-native run-ios`)*

---

## Testing & Verification

### Backend
```bash
cd backend
npm run typecheck   # TypeScript check (tsc --noEmit)
npm run build       # Compile to dist/
npm test            # Run security, OTP, and RBAC tests
```

### Mobile
```bash
cd apps/mobile
npx tsc --noEmit    # TypeScript check
npm run lint        # ESLint check
```

---

## API Endpoints (`/api/v1`)

- **Auth**: `POST /auth/request-otp`, `POST /auth/verify-otp`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`, `PATCH /auth/me`
- **Public / User Vendors**: `GET /vendors`, `GET /vendors/:id`, `GET /vendors/:id/services`, `GET /vendors/:id/slots?date=YYYY-MM-DD`, `GET /vendors/:id/reviews`
- **Vendor Dashboard (`VENDOR` role)**: `GET /vendor/profile`, `PATCH /vendor/profile`, `POST /vendor/services`, `PATCH /vendor/services/:serviceId`, `DELETE /vendor/services/:serviceId`, `PATCH /vendor/business-hours`, `GET /vendor/reviews`, `GET /vendor/bookings`, `PATCH /vendor/bookings/:id/status`
- **Bookings**: `POST /bookings`, `GET /bookings/my`, `GET /bookings/:id`, `PATCH /bookings/:id/cancel`
- **Reviews**: `POST /reviews`
- **Cloudinary Uploads**: `POST /uploads/signature`

---

## Deployment & Shareable APK

1. **Backend (Render)**:
   - Root Directory: `backend`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Configure all production environment variables in Render and allow `0.0.0.0/0` in MongoDB Atlas Network Access.
2. **Release APK**:
   - Update `API_BASE_URL` in `apps/mobile/src/services/api.ts` to your live HTTPS backend URL.
   - Run `gradlew.bat assembleRelease` in `apps/mobile/android` to generate `apps/mobile/android/app/build/outputs/apk/release/app-release.apk`.
