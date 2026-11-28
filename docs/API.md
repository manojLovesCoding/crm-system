# CRM System – API Documentation

## 1. Overview

This document describes the REST API endpoints provided by the CRM System backend.

The backend is built using Node.js, Express.js, TypeScript, Prisma ORM, and PostgreSQL.

### Base URL

Development:

```text
http://localhost:4000/api
```

All endpoints are relative to this base URL.

## 2. Authentication

The CRM API uses JWT authentication through HTTP-only cookies.

- Users log in using their email and password.
- The backend issues a JWT stored in an HTTP-only cookie named `crm_token`.
- Protected endpoints require a valid authentication cookie.
- The frontend must send requests with credentials enabled.
- Password changes invalidate existing sessions.
- Deactivated employees cannot access protected endpoints.

### Authentication Endpoints

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/auth/register-admin` | Public, initial setup only | Register the first Admin |
| POST | `/auth/login` | Public | Log in |
| GET | `/auth/me` | Required | Get current authenticated user |
| POST | `/auth/logout` | Required | Log out |

**Important:** Public Admin registration is available only while no Admin account exists.

## 3. User Roles and Permissions

The CRM supports two roles:

| Role | Permissions |
|---|---|
| ADMIN | Full access to CRM records, reports, team management, and settings |
| SALES_REP | Access to assigned records and permitted reports |

### Role-Based Access

- Admins can view and manage all Leads, Customers, Deals, and Activities.
- Sales Representatives can access only records assigned to them.
- Admins can assign and reassign records to Sales Representatives.
- Sales Representatives cannot access Team Management.
- The Sales Representative Performance report is Admin-only.
- Sales Representatives receive report data based on their own assigned records.

## 4. Leads API

Base path: `/leads`

All endpoints require authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/leads` | Create a lead |
| GET | `/leads` | Get all accessible leads |
| GET | `/leads/:id` | Get a lead by ID |
| PATCH | `/leads/:id` | Update a lead |
| DELETE | `/leads/:id` | Delete a lead |

### Permissions

- Admins can access all leads.
- Sales Representatives can access only leads assigned to them.
- Sales Representatives are automatically assigned as the owner when creating a lead.
- Admins can assign or reassign leads.

## 5. Customers API

Base path: `/customers`

All endpoints require authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/customers` | Create a customer |
| GET | `/customers` | Get all accessible customers |
| GET | `/customers/:id` | Get a customer by ID |
| PATCH | `/customers/:id` | Update a customer |
| DELETE | `/customers/:id` | Delete a customer |

### Permissions

- Admins can access all customers.
- Sales Representatives can access only customers assigned to them.
- Admins can assign or reassign customers to Sales Representatives.

## 6. Deals API

Base path: `/deals`

All endpoints require authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/deals` | Create a deal |
| GET | `/deals` | Get all accessible deals |
| GET | `/deals/:id` | Get a deal by ID |
| PATCH | `/deals/:id` | Update a deal |
| DELETE | `/deals/:id` | Delete a deal |

### Permissions

- Admins can access all deals.
- Sales Representatives can access only deals assigned to them.
- Admins can assign or reassign deals to Sales Representatives.

## 7. Activities API

Base path: `/activities`

All endpoints require authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/activities` | Create an activity |
| GET | `/activities` | Get all accessible activities |
| GET | `/activities/:id` | Get an activity by ID |
| PATCH | `/activities/:id` | Update an activity |
| DELETE | `/activities/:id` | Delete an activity |

### Permissions

- Admins can access all activities.
- Sales Representatives can access only activities assigned to them.
- Admins can assign or reassign activities to Sales Representatives.

## 8. Reports API

Base path: `/reports`

All endpoints require authentication.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/reports/overview` | Admin and Sales Rep | CRM summary metrics |
| GET | `/reports/leads` | Admin and Sales Rep | Lead analytics |
| GET | `/reports/deals` | Admin and Sales Rep | Deal and pipeline analytics |
| GET | `/reports/activities` | Admin and Sales Rep | Activity analytics |
| GET | `/reports/performance` | Admin only | Sales Representative performance |

### Permissions

- Admins receive company-wide report data.
- Sales Representatives receive report data based on their assigned records.
- The Sales Representative Performance endpoint is restricted to Admins.

## 9. Team Management API

Base path: `/team`

All endpoints require Admin authentication.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/team` | Admin only | List Sales Representatives |
| POST | `/team` | Admin only | Create a Sales Representative |
| GET | `/team/:id` | Admin only | Get employee details |
| PATCH | `/team/:id` | Admin only | Update employee details or active status |

### Permissions

- Only Admins can access Team Management.
- Admins can create Sales Representative accounts.
- Admins can update employee names and email addresses.
- Admins can deactivate and reactivate employees.
- Passwords are never returned in API responses.

## 10. Settings API

Base path: `/settings`

All endpoints require authentication.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/settings/profile` | Get current user's profile |
| PATCH | `/settings/profile` | Update current user's profile |
| PATCH | `/settings/change-password` | Change account password |

### Security

- Users can update their own profile.
- Users must provide their current password to change their password.
- Passwords are securely hashed before storage.
- Changing a password invalidates existing authentication sessions.
- The user must log in again after changing their password.

## 11. API Validation and Error Handling

The backend uses Zod schemas to validate incoming request data.

Invalid request data is rejected by the validation middleware.

Common HTTP status codes include:

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Invalid request data |
| 401 | Authentication required or invalid session |
| 403 | Insufficient permissions or inactive account |
| 404 | Resource not found or inaccessible |
| 409 | Resource conflict, such as duplicate email |
| 500 | Internal server error |

Actual response messages and payloads depend on the endpoint.

## 12. Health Check

The backend provides a health-check endpoint.

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/api/health` | Not required | Check backend availability |

Development URL:

```text
http://localhost:4000/api/health
```

## 13. API Security Features

The CRM API implements the following security measures:

- JWT authentication using HTTP-only cookies.
- Password hashing using bcrypt.
- Role-based access control.
- Record-level access restrictions.
- Zod request validation.
- Session invalidation after password changes.
- Session invalidation when employee account status changes.
- Database-backed token version verification.
- Protection against unauthorized access to employee records.

## 14. Related Documentation

- [Main Project README](../README.md)
- [Environment Configuration](./ENVIRONMENT.md)
