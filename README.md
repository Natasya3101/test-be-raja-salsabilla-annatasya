# Employee Management System - Backend API

Backend API untuk sistem Employee Login & Management Access dengan JWT Authentication, Role-Based Access Control (RBAC), dan Hierarchical Menu Management.

## Features

- **Authentication dengan JWT**
  - Login dengan username dan password
  - Support untuk multiple roles per employee
  - Role selection untuk employee dengan jabatan ganda
  - Token-based authentication dengan expiration

- **Role-Based Access Control (RBAC)**
  - Management CRUD untuk roles
  - Assignment menu access ke role
  - Granular permissions (view, create, update, delete)

- **Hierarchical Menu Management**
  - Menu dengan structure unlimited levels
  - Parent-child relationship
  - Automatic menu tree building
  - Menu access berdasarkan role

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **Authentication:** JWT (jsonwebtoken)
- **Password Hashing:** bcrypt
- **Package Manager:** pnpm

## Prerequisites

- Node.js (v18 atau lebih baru)
- PostgreSQL (v14 atau lebih baru)
- pnpm (v8 atau lebih baru)

## Installation

### 1. Clone repository
```bash
git clone <repository-url>
cd project-name
```

### 2. Install dependencies
```bash
pnpm install
```

### 3. Setup environment variables
```bash
cp .env.example .env
```

Edit file `.env` dengan konfigurasi database Anda:
```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=employee_management_db
DB_USER=postgres
DB_PASSWORD=your_password_here

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here_change_in_production
JWT_EXPIRES_IN=24h
```

### 4. Create database
```bash
# Login ke PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE employee_management_db;

# Exit
\q
```

### 5. Run migrations
```bash
pnpm migrate
```

### 6. Seed database (optional)
```bash
pnpm seed
```

### 7. Start development server
```bash
pnpm dev
```

Server akan berjalan di `http://localhost:3000`

## Available Scripts

| Script | Description |
|--------|-------------|
| `pnpm start` | Start production server |
| `pnpm dev` | Start development server dengan nodemon |
| `pnpm migrate` | Run database migrations |
| `pnpm seed` | Seed database dengan demo data |

## Project Structure

```
project-name/
├── database/
│   ├── migrations/
│   │   ├── 001_create_tables.sql
│   │   └── run-migrations.js
│   ├── seeds/
│   │   ├── seed-data.sql
│   │   └── run-seeds.js
│   └── ERD.md
├── src/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── menuController.js
│   │   └── roleController.js
│   ├── middlewares/
│   │   └── auth.js
│   ├── models/
│   │   ├── employeeModel.js
│   │   ├── menuModel.js
│   │   └── roleModel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── menuRoutes.js
│   │   └── roleRoutes.js
│   ├── utils/
│   │   └── menuBuilder.js
│   └── index.js
├── .env.example
├── .gitignore
├── package.json
├── API_DOCUMENTATION.md
└── README.md
```

## Database Schema

### Tables
- **employees** - Data karyawan
- **roles** - Data jabatan/role
- **employee_roles** - Relasi many-to-many antara employee dan role
- **menus** - Data menu dengan hierarchical structure
- **role_menu_access** - Access control untuk role ke menu

Lihat [database/ERD.md](database/ERD.md) untuk detail lengkap.

## API Documentation

Dokumentasi lengkap API tersedia di [API_DOCUMENTATION.md](API_DOCUMENTATION.md)

### Main Endpoints

#### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/select-role` - Select role (untuk multiple roles)
- `GET /api/auth/profile` - Get current user profile

#### Menu Management
- `GET /api/menus` - Get all menus (hierarchical)
- `GET /api/menus/:id` - Get menu by ID
- `POST /api/menus` - Create menu
- `PUT /api/menus/:id` - Update menu
- `DELETE /api/menus/:id` - Delete menu

#### Role Management
- `GET /api/roles` - Get all roles
- `GET /api/roles/:id` - Get role by ID
- `POST /api/roles` - Create role
- `PUT /api/roles/:id` - Update role
- `DELETE /api/roles/:id` - Delete role
- `GET /api/roles/:id/menu-access` - Get role menu access
- `POST /api/roles/menu-access` - Assign menu to role
- `DELETE /api/roles/:role_id/menu-access/:menu_id` - Remove menu from role

## Demo Users

Setelah running seed, Anda dapat menggunakan demo users berikut:

| Username | Password | Role(s) | Access |
|----------|----------|---------|--------|
| admin | password123 | Admin | All menus (full permissions) |
| manager1 | password123 | Manager | Menu 1, Menu 2 (view, create, update) |
| staff1 | password123 | Staff | Menu 3 only (view only) |
| multiRole | password123 | Manager, Staff | Testing multiple roles |

## Testing

### Test Login (Single Role)
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "password123"
  }'
```

### Test Login (Multiple Roles)
```bash
# Step 1: Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "multiRole",
    "password": "password123"
  }'

# Step 2: Select Role
curl -X POST http://localhost:3000/api/auth/select-role \
  -H "Content-Type: application/json" \
  -d '{
    "employee_id": 4,
    "role_id": 2
  }'
```

### Test Protected Endpoint
```bash
curl -X GET http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Menu Structure (Demo Data)

Sesuai dengan requirement di soal:

```
Menu 1
├── Menu 1.1
├── Menu 1.2
│   ├── Menu 1.2.1
│   └── Menu 1.2.2
└── Menu 1.3
    └── Menu 1.3.1

Menu 2
├── Menu 2.1
├── Menu 2.2
│   ├── Menu 2.2.1
│   ├── Menu 2.2.2
│   │   ├── Menu 2.2.2.1
│   │   └── Menu 2.2.2.2
│   └── Menu 2.2.3
└── Menu 2.3

Menu 3
├── Menu 3.1
└── Menu 3.2
```

## Security Features

- Password hashing dengan bcrypt (salt rounds: 10)
- JWT token dengan expiration time
- Protected endpoints dengan middleware authentication
- SQL injection prevention dengan parameterized queries
- CORS enabled untuk frontend integration

## Error Handling

API menggunakan standard HTTP status codes:
- `200` OK
- `201` Created
- `400` Bad Request
- `401` Unauthorized
- `403` Forbidden
- `404` Not Found
- `409` Conflict
- `500` Internal Server Error

Semua error response mengikuti format:
```json
{
  "success": false,
  "message": "Error message description"
}
```