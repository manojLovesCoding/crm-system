# Environment Configuration

This document explains how to configure environment variables for the CRM application.

The project uses separate environment files for the backend and frontend.

- Backend: `server/.env`
- Frontend: `client/.env.local`

Never commit environment files containing secrets to Git.

## 1. Backend Environment Variables

Create or update:

`server/.env`

Use the following template:

```env
# Server Configuration
PORT=4000
NODE_ENV=development

# Neon PostgreSQL
# Pooled connection string for the application
DATABASE_URL="YOUR_NEON_POOLED_CONNECTION_STRING"

# Direct connection string for Prisma migrations
DATABASE_URL_UNPOOLED="YOUR_NEON_DIRECT_CONNECTION_STRING"

# Authentication
JWT_SECRET="YOUR_SECURE_RANDOM_SECRET"
JWT_EXPIRES_IN=1d

# Frontend URL
CLIENT_URL=http://localhost:3000
```

### Variable descriptions

| Variable | Description |
|---|---|
| `PORT` | Port on which the Express backend runs. |
| `NODE_ENV` | Application environment, such as development or production. |
| `DATABASE_URL` | Pooled Neon PostgreSQL connection used by the application. |
| `DATABASE_URL_UNPOOLED` | Direct Neon PostgreSQL connection used by Prisma migrations. |
| `JWT_SECRET` | Secret used to sign and verify authentication tokens. |
| `JWT_EXPIRES_IN` | JWT expiration duration. The current setting is `1d`. |
| `CLIENT_URL` | Frontend URL allowed by the backend CORS configuration. |

### Generating a secure JWT secret

You can generate a random secret using Node.js.

Run this command in a terminal:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copy the generated value into `JWT_SECRET` in `server/.env`.

Do not share your JWT secret or database connection strings.

## 2. Frontend Environment Variables

Create or update:

`client/.env.local`

Add:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### Variable description

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL used by the frontend to communicate with the Express backend. |

The `NEXT_PUBLIC_` prefix makes this variable available to frontend code. Never put passwords, database credentials, or private authentication secrets in frontend environment variables.

## 3. Database Configuration

The application uses Neon PostgreSQL with Prisma ORM.

The Prisma configuration is located at:

`server/prisma.config.ts`

It uses `DATABASE_URL_UNPOOLED` for database migrations.

The Prisma Client connects to the database using `DATABASE_URL`.

### Run database migrations

From the backend directory:

```bash
cd server
npx prisma migrate dev
```

### Generate Prisma Client

```bash
npx prisma generate
```

## 4. Running the Application

The CRM application has two separate development servers.

### Start the backend

Open a terminal:

```bash
cd server
npm run dev
```

The backend runs at:

`http://localhost:4000`

Health check:

`http://localhost:4000/api/health`

### Start the frontend

Open another terminal:

```bash
cd client
npm run dev
```

The frontend runs at:

`http://localhost:3000`

## 5. Production Configuration

Before deploying the application:

- Set `NODE_ENV=production`.
- Configure the production frontend URL in `CLIENT_URL`.
- Configure the production frontend API URL in `NEXT_PUBLIC_API_URL`.
- Use production Neon database connection strings.
- Generate and configure a strong, unique `JWT_SECRET`.
- Use HTTPS for production.
- Keep environment variables in the hosting provider's secure environment-variable settings.
- Never upload `.env` or `.env.local` files to a public repository.

## 6. Environment File Security

The following files should remain private:

```text
server/.env
client/.env.local
```

Make sure they are excluded by the project's `.gitignore`.

If a secret is accidentally committed or exposed, rotate that secret immediately.

---

**Configuration complete:** The backend and frontend use separate environment files, and sensitive configuration remains outside the source code.