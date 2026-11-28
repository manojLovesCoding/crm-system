# CRM System

A full-stack Customer Relationship Management (CRM) application built with Next.js, Express.js, TypeScript, Prisma ORM, and PostgreSQL.

The application helps businesses manage leads, customers, deals, activities, employees, and sales performance through a centralized dashboard.

## Features

### Dashboard
- Overview of business performance.
- Lead status summary.
- Sales pipeline overview.
- Recent activities.

### Lead Management
- Create, view, update, and delete leads.
- Search and filter leads.
- Assign leads to Sales Representatives.
- Track lead status.

### Customer Management
- Create, view, update, and delete customers.
- Manage customer contact information.
- Assign customers to Sales Representatives.
- Track customer status.

### Deal Management
- Manage sales opportunities.
- Track deal stages and amounts.
- Link deals to leads and customers.
- Assign deals to Sales Representatives.

### Activity Management
- Manage calls, emails, meetings, tasks, and notes.
- Track activity status and due dates.
- Associate activities with leads, customers, and deals.
- Assign activities to employees.

### Reports & Analytics
- Business performance overview.
- Lead reports.
- Deal reports.
- Activity reports.
- Sales Representative performance reports for Admin users.

### Team Management
- Create Sales Representative accounts.
- View and update employee details.
- Activate and deactivate employees.

### Settings
- Update user profile.
- Change account password.

## User Roles

The CRM supports two roles:

| Feature | Admin | Sales Representative |
|---|---|---|
| Dashboard | All records | Assigned records |
| Leads | All records | Own records |
| Customers | All records | Own records |
| Deals | All records | Own records |
| Activities | All records | Own activities |
| Reports | All reports | Permitted reports |
| Sales Performance | Yes | No |
| Team Management | Yes | No |
| Settings | Yes | Yes |

## Technology Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide React
- Axios
- React Hook Form
- Zod
- Sonner
- Recharts

### Backend
- Node.js
- Express.js
- TypeScript
- Prisma ORM
- JSON Web Tokens (JWT)
- bcryptjs
- Zod
- Helmet
- Morgan

### Database
- PostgreSQL
- Neon PostgreSQL

## Project Structure

```text
crm-system/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── services/
│   │   ├── types/
│   │   ├── schemas/
│   │   └── utils/
│   ├── .env.local
│   └── package.json
│
├── server/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── prisma.config.ts
│   ├── .env
│   └── package.json
│
├── docs/
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before setting up the project:

- Node.js 20 or later.
- npm.
- PostgreSQL database (Neon PostgreSQL is used for this project).
- Git.

## Installation and Setup

### 1. Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd crm-system
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure backend environment variables

Create a `.env` file inside the `server` directory.

Configure the following variables:

```env
PORT=4000
NODE_ENV=development

DATABASE_URL="YOUR_NEON_POOLED_CONNECTION_STRING"
DATABASE_URL_UNPOOLED="YOUR_NEON_DIRECT_CONNECTION_STRING"

JWT_SECRET="YOUR_SECURE_RANDOM_SECRET"
JWT_EXPIRES_IN="1d"

CLIENT_URL="http://localhost:3000"
```

Never commit real database credentials or JWT secrets to Git.

### 4. Configure the database

From the `server` directory, run:

```bash
npx prisma migrate dev
npx prisma generate
```

These commands apply database migrations and generate the Prisma Client.

### 5. Start the backend

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:4000
```

Health check:

```text
http://localhost:4000/api/health
```

### 6. Install frontend dependencies

Open another terminal:

```bash
cd crm-system/client
npm install
```

### 7. Configure frontend environment variables

Create `.env.local` inside the `client` directory.

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### 8. Start the frontend

```bash
npm run dev
```

The frontend runs at:

```text
http://localhost:3000
```

## Authentication and Security

- JWT-based authentication.
- JWT stored in HTTP-only cookies.
- Password hashing using bcryptjs.
- Role-based authorization.
- Protected API endpoints.
- Database-backed token version validation.
- Existing sessions invalidated after password changes.
- Existing employee sessions invalidated when account status changes.
- Inactive employees cannot access protected APIs.
- Public Admin registration is disabled after the first Admin account is created.

## API Overview

All backend APIs use the base URL:

```text
http://localhost:4000/api
```

| Module | Endpoint |
|---|---|
| Authentication | `/auth` |
| Leads | `/leads` |
| Customers | `/customers` |
| Deals | `/deals` |
| Activities | `/activities` |
| Reports | `/reports` |
| Team Management | `/team` |
| Settings | `/settings` |

### Reports Endpoints

```text
GET /api/reports/overview
GET /api/reports/leads
GET /api/reports/deals
GET /api/reports/activities
GET /api/reports/performance
```

### Settings Endpoints

```text
GET   /api/settings/profile
PATCH /api/settings/profile
PATCH /api/settings/change-password
```

All protected endpoints require authentication. Access is restricted according to user roles.

## Available Scripts

### Backend

```bash
npm run dev
npm run build
npm start
npx tsc --noEmit
```

### Frontend

```bash
npm run dev
npm run build
npx tsc --noEmit
```

## Responsive Design

The CRM interface has been tested at the following viewport sizes:

| Device | Resolution |
|---|---|
| Desktop | 1440 × 900 |
| Tablet | 768 × 1024 |
| Mobile | 375 × 812 |

## Future Improvements

Potential future enhancements include:

- Forgot password and password recovery.
- Email notifications.
- Advanced reporting and data export.
- Additional dashboard analytics.
- Automated testing.
- Production deployment.

## License

This project is currently maintained as a private CRM application.
