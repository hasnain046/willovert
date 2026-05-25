# 🚀 SmartOffer — Slot Booking Platform

> **Hackathon Project** | Monetize unused capacity with discounted time-based offer slots.

![SmartOffer Banner](./docs/banner-placeholder.png)

---

## 📌 Project Overview

**SmartOffer** is a full-stack web application that helps service-based businesses (gyms, restaurants, salons, clinics, coaching centers, turfs) create limited-time discounted offer slots and let customers book them through a beautiful public website.

**Problem Solved:** Businesses lose revenue from unused time slots. SmartOffer turns empty capacity into bookings.

---

## 🏗️ Architecture

```
SmartOfferSlotBooking/
├── backend/                    # .NET 8 Clean Architecture API
│   ├── SmartOffer.Domain/      # Entities, Enums, Interfaces
│   ├── SmartOffer.Application/ # DTOs, Service Interfaces
│   ├── SmartOffer.Infrastructure/ # EF Core, Services, Repositories
│   └── SmartOffer.API/         # Controllers, Middleware, Program.cs
├── frontend/                   # React + TypeScript + Vite
│   └── src/
│       ├── components/         # Reusable UI components
│       ├── pages/              # Admin + Public pages
│       ├── layouts/            # AdminLayout, PublicLayout
│       ├── services/           # Axios API layer
│       ├── store/              # Zustand state management
│       ├── types/              # TypeScript interfaces
│       └── utils/              # Helpers, formatters
├── docker-compose.yml
└── .env.example
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, Framer Motion |
| State | Zustand |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Icons | Lucide React |
| QR Code | qrcode.react |
| Backend | .NET 8 Web API, Clean Architecture |
| ORM | Entity Framework Core 8 |
| Database | SQLite (via Entity Framework Core) |
| Auth | JWT Bearer + BCrypt |
| Docs | Swagger / OpenAPI |
| DevOps | Docker, docker-compose |

---

## ⚡ Quick Start

### Prerequisites
- Node.js 20+
- .NET 8 SDK

### Option A — Docker (Recommended)

```bash
git clone <repo-url>
cd SmartOfferSlotBooking
cp .env.example .env
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Swagger: http://localhost:5000/swagger

### Option B — Manual Setup

**Backend:**
```bash
cd backend/SmartOffer.API
dotnet restore
dotnet run
```

**Frontend:**
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

---

## 🗄️ Database Migration

```bash
cd backend
dotnet ef migrations add InitialCreate --project SmartOffer.Infrastructure --startup-project SmartOffer.API
dotnet ef database update --project SmartOffer.Infrastructure --startup-project SmartOffer.API
```

Seed data is applied automatically on first run.

---

## 🔐 Admin Credentials

| Field | Value |
|-------|-------|
| Email | admin@example.com |
| Password | Password@123 |

---

## 📡 API Documentation

Swagger UI: **http://localhost:5000/swagger**

### Key Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/login | Admin login |
| GET | /api/offers | List all offers (public) |
| GET | /api/offers/{id} | Offer details (public) |
| POST | /api/offers | Create offer (admin) |
| GET | /api/offers/{offerId}/slots | Get slots for offer |
| POST | /api/bookings | Create booking (public) |
| GET | /api/bookings | List all bookings (admin) |
| PUT | /api/bookings/{id}/status | Update booking status (admin) |
| GET | /api/dashboard/summary | Dashboard metrics (admin) |
| GET | /api/export/bookings/csv | Export CSV (admin) |
| POST | /api/waitlist | Join waitlist |
| POST | /api/coupons/validate | Validate coupon |
| POST | /api/notifications/mock | Mock notification log |

---

## 🎯 Features

### Admin
- ✅ Secure JWT login
- ✅ Dashboard with 8 KPI metrics + 3 charts
- ✅ Create/Edit/Delete/Pause offers
- ✅ Slot management with calendar view
- ✅ Booking management with status updates
- ✅ CSV export
- ✅ Business profile management
- ✅ Dark/Light mode

### Customer (Public)
- ✅ Browse active offers with filters
- ✅ Offer detail with QR code
- ✅ Slot selection + booking form
- ✅ Coupon code support
- ✅ Booking confirmation with QR
- ✅ Cancellation via secure link
- ✅ Waitlist when slot is full
- ✅ Countdown timer on offers
- ✅ Mobile responsive

---

## 🧪 Demo Data

After running migrations, the following seed data is available:

**Businesses:**
- FitZone Gym (Bangalore)
- Spice Garden Restaurant (Bangalore)
- Glow Salon (Bangalore)

**Offers:**
- Afternoon Gym Session — ₹199 (60% off ₹500)
- Lunch Happy Hour — ₹399 (50% off ₹800)
- Happy Hour Hair Treatment — ₹599 (50% off ₹1200)

**Coupons:**
- `SAVE20` — 20% off
- `FLAT50` — ₹50 flat off

---

## 📸 Screenshots

| Page | Screenshot |
|------|-----------|
| Public Offers | ![](./docs/screenshots/offers-placeholder.png) |
| Offer Detail | ![](./docs/screenshots/detail-placeholder.png) |
| Booking Form | ![](./docs/screenshots/booking-placeholder.png) |
| Admin Dashboard | ![](./docs/screenshots/dashboard-placeholder.png) |
| Swagger UI | ![](./docs/screenshots/swagger-placeholder.png) |

---

## 📊 ER Diagram

![ER Diagram](./docs/er-diagram-placeholder.png)

**Tables:** Users → Businesses → Offers → OfferSlots → Bookings → Waitlists → Notifications → Coupons

---

## 🐳 Docker Services

| Service | Port | Description |
|---------|------|-------------|
| postgres | 5432 | PostgreSQL database |
| backend | 5000 | .NET 8 API |
| frontend | 3000 | React app (nginx) |

---

## 📄 License

MIT License — Built for hackathon purposes.

---

> Built with ❤️ for the hackathon. SmartOffer — Turn empty slots into revenue.
