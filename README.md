# LocalFix — Neighborhood Home Services Booking Platform

> "Your Neighborhood's Trusted Repairman, One Tap Away."

LocalFix is a full-stack, two-sided local home-services booking platform connecting households directly with independent, background-verified local service providers (plumbers, electricians, AC technicians, cleaners, painters, etc.).

---

## 🎨 UI & Design Identity

Built with a **Neighborhood Trust Network** concept rather than generic SaaS design:
- **Palette:** Terracotta Clay (`#D9532F`), Deep Ink Navy (`#1B2A32`), Warm Cream Canvas (`#FBF9F5`), Stone Gray accents (`#E6DFD5`).
- **Typography:** Display serif (*Fraunces*) for headings + clean grotesk sans (*Plus Jakarta Sans*) for body text.
- **Components:** Custom `Button`, tactile `Card` with bulletin border lift, `Badge` with verification stamp, `StatusStepper` timeline, `RatingStars`, `Modal`, `Toast`, and `NotificationDropdown`.

---

## 🚀 Key Features

1. **JWT Auth via httpOnly Cookie:** Secure login/registration with role toggle (`USER` / `PROVIDER` / `ADMIN`), password hashing using `bcryptjs`.
2. **Provider Search & Filtering:** Filter by specialty category, city/service area, minimum star rating, verified status, and sorting (rating, reviews, name).
3. **Provider Profile & Service Manager:** Independent tradesmen list active services with custom pricing (`flat rate`, `per hour`), estimated duration, response time, and bio.
4. **Interactive Booking Lifecycle:** Full status progression (`REQUESTED → ACCEPTED / REJECTED → COMPLETED → REVIEWED`) tracked via a horizontal stepper timeline with status history timestamps.
5. **Verified 1:1 Reviews:** Reviews are unlockable strictly after a booking reaches `COMPLETED` status. Schema-enforced unique index on `bookingId` prevents duplicate reviews and recalculates provider aggregate ratings automatically.
6. **In-App Notifications:** Real-time database notifications when booking requests are submitted, accepted, completed, or reviewed.
7. **Role-Based Dashboards:**
   - **Customer:** View booking history, status steppers, and submit reviews.
   - **Provider:** Manage incoming requests (Accept/Decline/Complete), edit service catalog, update business profile, view earnings metrics.
   - **Admin:** Moderate users/providers, toggle verified provider badges, platform analytics.

---

## 🛠️ Tech Stack

- **Framework:** Next.js 14+ (App Router, Route Handlers)
- **Database:** MongoDB with Mongoose ODM (Serverless cached connection helper)
- **Auth:** JWT (`jsonwebtoken`) in `httpOnly` cookie + `bcryptjs`
- **Styling:** Tailwind CSS (Custom design system tokens in `app/globals.css`), `clsx`, `tailwind-merge`
- **Icons:** `lucide-react`
- **Script Runner:** `tsx` for MongoDB seeding

---

## 📁 Project Structure

```
├── app/
│   ├── layout.tsx                # Root layout with custom Google fonts & AuthProvider
│   ├── page.tsx                  # Landing page (hero, categories, top pros, timeline, CTA)
│   ├── search/page.tsx           # Provider search & filtering
│   ├── providers/[id]/page.tsx   # Public provider detail profile & service booking
│   ├── booking/[id]/page.tsx     # Interactive booking status timeline tracker
│   ├── login/page.tsx            # Login with role redirection
│   ├── register/page.tsx         # Account registration (Customer vs Provider)
│   ├── dashboard/
│   │   ├── user/page.tsx         # Customer dashboard (Bookings & Reviews)
│   │   ├── provider/page.tsx     # Provider dashboard (Incoming requests & Services)
│   │   └── admin/page.tsx        # Admin moderation console
│   └── api/
│       ├── auth/                 # register, login, logout, me
│       ├── providers/            # list/search, detail, profile update
│       ├── services/             # create, edit, delete
│       ├── bookings/             # create, list, detail, status update
│       ├── reviews/              # submit, provider reviews list
│       └── notifications/        # fetch, mark read
├── components/
│   ├── context/AuthContext.tsx   # Global authentication session & notifications state
│   ├── ui/                       # Button, Card, Badge, StatusStepper, RatingStars, Modal
│   ├── layout/                   # Navbar, Footer, NotificationDropdown
│   ├── providers/                # ProviderCard, ProviderFilter
│   ├── bookings/                 # BookingModal
│   └── reviews/                  # ReviewModal
├── lib/
│   ├── db.ts                     # Mongoose connection caching helper for Vercel
│   ├── auth.ts                   # JWT & bcrypt helpers
│   ├── types.ts                  # TypeScript models & response types
│   ├── notifications.ts          # DB notification creator
│   └── models/                   # User, Provider, Service, Booking, Review, Notification
├── scripts/
│   └── seed.ts                   # Realistic sample data seeder
└── README.md
```

---

## ⚙️ Setup & Local Development

### 1. Environment Variables
Create a `.env.local` file in the root directory:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/localfix
JWT_SECRET=localfix_jwt_secret_neighborhood_trust_2026
```

### 2. Seed Database
Run the seed script to populate sample users, providers, services, bookings, and reviews:

```bash
npm run seed
```

#### Demo Accounts Created by Seed Script:
- **Customer:** `john@example.com` / `password123`
- **Customer:** `sarah@example.com` / `password123`
- **Provider (Plumber):** `marcus@apexplumbing.com` / `password123`
- **Provider (Electrician):** `elena@voltagemaster.com` / `password123`
- **Admin:** `admin@localfix.com` / `password123`

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🌐 Deploying to Vercel & MongoDB Atlas

1. **MongoDB Atlas:**
   - Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
   - Get your MongoDB connection string (e.g., `mongodb+srv://<username>:<password>@cluster.mongodb.net/localfix?retryWrites=true&w=majority`).

2. **Vercel Deployment:**
   - Push code to GitHub/GitLab.
   - Import project into Vercel.
   - Add Environment Variables in Vercel project settings:
     - `MONGODB_URI` = your Atlas connection string
     - `JWT_SECRET` = your production secret key
   - Deploy!
