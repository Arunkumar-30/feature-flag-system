# Multi-Tenant Feature Flag Management System

A SaaS-like feature flag system with three separate React frontends, a Node.js/Express backend, and MySQL via Sequelize.

---

## Architecture

```
feature-flag-system/
├── backend/                  # Node.js + Express + Sequelize (MySQL)
│   ├── config/database.js    # Sequelize connection
│   ├── models/               # Organization, User, FeatureFlag
│   ├── controllers/          # Business logic
│   ├── routes/               # API endpoints
│   ├── middleware/auth.js     # JWT + role guard
│   └── server.js
│
├── frontend-superadmin/      # React app on port 3000
├── frontend-admin/           # React app on port 3001
└── frontend-user/            # React app on port 3002
```

---

## Tech Stack

| Layer        | Technology                          |
|--------------|-------------------------------------|
| Backend      | Node.js, Express                    |
| Database     | MySQL + Sequelize ORM               |
| Auth         | Custom JWT (bcryptjs)               |
| Frontend     | React 18                            |
| State        | Redux Toolkit (@reduxjs/toolkit)    |
| HTTP client  | Axios (with proxy to backend)       |

---

## Setup

### 1. MySQL Database

```sql
CREATE DATABASE feature_flags_db;
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials
npm install
npm run dev
```

Backend runs on **http://localhost:5000**

### 3. Super Admin Frontend (port 3000)

```bash
cd frontend-superadmin
npm install
npm start
```

### 4. Org Admin Frontend (port 3001)

```bash
cd frontend-admin
npm install
npm start
```

### 5. End User Frontend (port 3002)

```bash
cd frontend-user
npm install
npm start
```

---

## Default Credentials

**Super Admin** (set in `.env`):
- Email: `superadmin@byepo.com`
- Password: `SuperAdmin@123`

---

## User Flow

### Step 1 — Super Admin (port 3000)
1. Login with super admin credentials
2. Create one or more organizations (e.g. "Acme Corp")

### Step 2 — Org Admin (port 3001)
1. Click **Sign Up**, select the organization created above
2. Fill name, email, password → account created
3. Login and manage feature flags:
   - Create flags (e.g. `dark_mode`, `beta_checkout`)
   - Toggle enable/disable with a switch
   - Delete flags
4. Go to **End Users** tab → add end users for your organization

### Step 3 — End User (port 3002)
1. Login with credentials created by the Org Admin
2. Enter a feature key (e.g. `dark_mode`) → click Check
3. See whether the feature is **enabled** or **disabled**
4. Use **checkbox mode** or **text input mode** (togglable)
5. Recent check history shown below

---

## API Reference

### Auth
| Method | Endpoint                    | Access     | Description            |
|--------|-----------------------------|------------|------------------------|
| POST   | /api/auth/super-admin/login | Public     | Super Admin login      |
| POST   | /api/auth/org-admin/signup  | Public     | Org Admin registration |
| POST   | /api/auth/org-admin/login   | Public     | Org Admin login        |
| POST   | /api/auth/end-user/login    | Public     | End User login         |

### Organizations
| Method | Endpoint                    | Access      | Description              |
|--------|-----------------------------|-------------|--------------------------|
| GET    | /api/organizations/public   | Public      | List orgs (signup dropdown) |
| POST   | /api/organizations          | Super Admin | Create organization      |
| GET    | /api/organizations          | Super Admin | List all organizations   |

### Feature Flags
| Method | Endpoint                    | Access    | Description              |
|--------|-----------------------------|-----------|--------------------------|
| POST   | /api/feature-flags          | Org Admin | Create flag              |
| GET    | /api/feature-flags          | Org Admin | List org's flags         |
| PUT    | /api/feature-flags/:id      | Org Admin | Update/toggle flag       |
| DELETE | /api/feature-flags/:id      | Org Admin | Delete flag              |
| POST   | /api/feature-flags/check    | End User  | Check if flag is enabled |

### Users
| Method | Endpoint                    | Access    | Description              |
|--------|-----------------------------|-----------|--------------------------|
| POST   | /api/users                  | Org Admin | Create end user          |
| GET    | /api/users                  | Org Admin | List org's end users     |

---

## Data Models

### Organization
```
id (UUID PK), name, slug, description, isActive, createdAt, updatedAt
```

### User
```
id (UUID PK), email, password (bcrypt), name,
role (super_admin | org_admin | end_user),
organizationId (FK → Organization), isActive
```

### FeatureFlag
```
id (UUID PK), featureKey (unique per org), name, description,
isEnabled, organizationId (FK), createdBy (FK → User)
```

---

## Key Design Decisions

1. **Static Super Admin** — credentials in `.env`, no DB row needed. Avoids chicken-and-egg bootstrap problem.
2. **Role-based middleware** — single `requireRole(...roles)` guard applied per route group.
3. **Feature key uniqueness** — enforced at DB level with composite unique index `(featureKey, organizationId)`.
4. **Public org list endpoint** — `/api/organizations/public` lets new admins see orgs during signup without a token.
5. **Redux Toolkit** — each domain (auth, flags, users) has its own slice with async thunks for clean separation.
6. **Proxy** — all three frontends proxy `/api/*` to `localhost:5000` via CRA's proxy field, avoiding CORS issues in dev.
