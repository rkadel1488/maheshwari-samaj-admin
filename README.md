# Maheshwari Samaj Biratnagar — Admin Dashboard

A full-stack community management platform for **Maheshwari Samaj Biratnagar**, built with React + TypeScript + Node.js + PostgreSQL.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL (via Prisma ORM) |
| Auth | JWT + bcrypt |
| Theme | Maroon `#8B1A1A` + Gold `#C9A84C` |

## Features / Modules

| Module | Description |
|---|---|
| 🏠 Dashboard | Stats overview, charts, upcoming events, audit feed |
| 👥 Members | Member directory with search, filters, CSV export |
| 🩸 Blood Donors | Registry with live availability & blood group filter |
| 💼 Job Portal | Post, approve, and manage community job listings |
| 📢 Announcements | Create announcements, news & notices (draft/publish) |
| 📅 Events | Manage community events with dates and venues |
| 🖼️ Gallery | Photo gallery organized by albums |
| 💍 Matrimony | Profile submissions with approval workflow |
| 👤 Users & Roles | 4-level RBAC (Super Admin, Committee Admin, Editor, Viewer) |
| 📋 Audit Logs | Full activity log for accountability |

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+

### Backend
```bash
cd backend
cp .env.example .env          # fill in DATABASE_URL and JWT_SECRET
npm install
npm run db:migrate             # runs Prisma migrations
npm run db:seed                # seeds super admin + sample data
npm run dev                    # starts on http://localhost:5000
```

### Frontend
```bash
cd frontend
cp .env.example .env           # set VITE_API_URL if needed
npm install
npm run dev                    # starts on http://localhost:5173
```

### Default Credentials
| Email | Password | Role |
|---|---|---|
| admin@maheshwarisamaj.org.np | Admin@1234 | Super Admin |
| committee@maheshwarisamaj.org.np | Admin@1234 | Committee Admin |

## Role Permissions

| Feature | Viewer | Editor | Committee Admin | Super Admin |
|---|:---:|:---:|:---:|:---:|
| View members/donors | ✅ | ✅ | ✅ | ✅ |
| Manage members/donors | | | ✅ | ✅ |
| Manage content/events | | ✅ | ✅ | ✅ |
| Manage jobs/matrimony | | | ✅ | ✅ |
| Manage users & roles | | | | ✅ |
| View audit logs | | | | ✅ |

## Project Structure
```
maheshwari-samaj-admin/
├── backend/          # Node.js + Express + Prisma
│   ├── prisma/       # Schema + seed
│   └── src/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       └── utils/
└── frontend/         # React + TypeScript + Tailwind
    └── src/
        ├── api/      # API service layer (RN-ready)
        ├── components/
        ├── context/  # AuthContext
        ├── hooks/
        ├── pages/    # All admin pages
        ├── types/    # TypeScript interfaces
        └── utils/
```

## React Native Conversion

Business logic is fully separated in `src/api/` and `src/context/`. To convert to React Native:
1. Replace `src/components/` with React Native components
2. Replace `react-router-dom` with `@react-navigation`
3. Replace `localStorage` with `AsyncStorage`
4. All API calls, auth logic, and hooks remain identical

---

Prepared by **Design Studio Blueberry** · Contact: 9842049320
