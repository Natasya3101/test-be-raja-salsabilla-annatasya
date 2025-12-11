# API Documentation - Employee Management System

Base URL: `http://localhost:3000`

## Table of Contents
1. [Authentication Endpoints](#authentication-endpoints)
2. [Menu Management Endpoints](#menu-management-endpoints)
3. [Role Management Endpoints](#role-management-endpoints)
4. [Common Response Format](#common-response-format)
5. [Error Handling](#error-handling)

---

## Authentication Endpoints

### 1. Login (Step 1)
Login dengan username dan password. Jika user memiliki multiple roles, akan diminta untuk memilih role.

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "username": "admin",
  "password": "password123"
}
```

**Response (Single Role):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "employee": {
      "id": 1,
      "username": "admin",
      "name": "Admin User",
      "email": "admin@company.com"
    },
    "role": {
      "id": 1,
      "name": "Admin",
      "description": "Administrator dengan akses penuh"
    },
    "menus": [
      {
        "id": 1,
        "name": "Menu 1",
        "url": "/menu-1",
        "icon": "icon-menu-1",
        "order_number": 1,
        "permissions": {
          "can_view": true,
          "can_create": true,
          "can_update": true,
          "can_delete": true
        },
        "children": [
          {
            "id": 2,
            "name": "Menu 1.1",
            "url": "/menu-1/menu-1-1",
            "icon": "icon-menu-1-1",
            "order_number": 1,
            "permissions": {
              "can_view": true,
              "can_create": true,
              "can_update": true,
              "can_delete": true
            },
            "children": []
          }
        ]
      }
    ]
  }
}
```

**Response (Multiple Roles):**
```json
{
  "success": true,
  "message": "Multiple roles detected. Please select a role.",
  "data": {
    "employee": {
      "id": 4,
      "username": "multiRole",
      "name": "Multi Role User",
      "email": "multirole@company.com"
    },
    "roles": [
      {
        "id": 2,
        "name": "Manager",
        "description": "Manager dengan akses menengah"
      },
      {
        "id": 3,
        "name": "Staff",
        "description": "Staff dengan akses terbatas"
      }
    ],
    "requireRoleSelection": true
  }
}
```

### 2. Select Role (Step 2 - untuk Multiple Roles)
Memilih role setelah login jika user memiliki multiple roles.

**Endpoint:** `POST /api/auth/select-role`

**Request Body:**
```json
{
  "employee_id": 4,
  "role_id": 2
}
```

**Response:**
```json
{
  "success": true,
  "message": "Role selected successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "employee": {
      "id": 4,
      "username": "multiRole",
      "name": "Multi Role User",
      "email": "multirole@company.com"
    },
    "role": {
      "id": 2,
      "name": "Manager",
      "description": "Manager dengan akses menengah"
    },
    "menus": [...]
  }
}
```

### 3. Get Profile
Mendapatkan profile user yang sedang login beserta menu yang bisa diakses.

**Endpoint:** `GET /api/auth/profile`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "employee": {
      "id": 1,
      "username": "admin",
      "name": "Admin User",
      "email": "admin@company.com"
    },
    "role": {
      "id": 1,
      "name": "Admin"
    },
    "menus": [...]
  }
}
```

---

## Menu Management Endpoints

Semua endpoint menu memerlukan authentication token.

### 1. Get All Menus (Hierarchical)
Mendapatkan semua menu dalam bentuk hierarchical tree.

**Endpoint:** `GET /api/menus`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "menus": [
      {
        "id": 1,
        "name": "Menu 1",
        "url": "/menu-1",
        "icon": "icon-menu-1",
        "order_number": 1,
        "permissions": {
          "can_view": true,
          "can_create": true,
          "can_update": true,
          "can_delete": true
        },
        "children": [
          {
            "id": 2,
            "name": "Menu 1.1",
            "url": "/menu-1/menu-1-1",
            "icon": "icon-menu-1-1",
            "order_number": 1,
            "permissions": {
              "can_view": true,
              "can_create": true,
              "can_update": true,
              "can_delete": true
            },
            "children": []
          }
        ]
      }
    ],
    "flat": [...]
  }
}
```

### 2. Get Menu by ID
Mendapatkan detail menu berdasarkan ID.

**Endpoint:** `GET /api/menus/:id`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Menu 1",
    "parent_id": null,
    "url": "/menu-1",
    "icon": "icon-menu-1",
    "order_number": 1,
    "is_active": true,
    "created_at": "2025-12-10T10:00:00.000Z",
    "updated_at": "2025-12-10T10:00:00.000Z"
  }
}
```

### 3. Create Menu
Membuat menu baru. Menu dapat memiliki parent untuk membuat hierarchical structure.

**Endpoint:** `POST /api/menus`

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "name": "Menu 4",
  "parent_id": null,
  "url": "/menu-4",
  "icon": "icon-menu-4",
  "order_number": 4
}
```

**Request Body (Child Menu):**
```json
{
  "name": "Menu 4.1",
  "parent_id": 20,
  "url": "/menu-4/menu-4-1",
  "icon": "icon-menu-4-1",
  "order_number": 1
}
```

**Response:**
```json
{
  "success": true,
  "message": "Menu created successfully",
  "data": {
    "id": 20,
    "name": "Menu 4",
    "parent_id": null,
    "url": "/menu-4",
    "icon": "icon-menu-4",
    "order_number": 4,
    "is_active": true,
    "created_at": "2025-12-10T10:00:00.000Z",
    "updated_at": "2025-12-10T10:00:00.000Z"
  }
}
```

### 4. Update Menu
Mengupdate menu yang sudah ada.

**Endpoint:** `PUT /api/menus/:id`

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "name": "Menu 1 (Updated)",
  "parent_id": null,
  "url": "/menu-1-updated",
  "icon": "icon-menu-1-new",
  "order_number": 1,
  "is_active": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Menu updated successfully",
  "data": {
    "id": 1,
    "name": "Menu 1 (Updated)",
    "parent_id": null,
    "url": "/menu-1-updated",
    "icon": "icon-menu-1-new",
    "order_number": 1,
    "is_active": true,
    "created_at": "2025-12-10T10:00:00.000Z",
    "updated_at": "2025-12-10T11:00:00.000Z"
  }
}
```

### 5. Delete Menu
Menghapus menu. Jika menu memiliki children, semua children akan ikut terhapus (CASCADE).

**Endpoint:** `DELETE /api/menus/:id`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "message": "Menu deleted successfully (including all child menus)"
}
```

---

## Role Management Endpoints

Semua endpoint role memerlukan authentication token.

### 1. Get All Roles
Mendapatkan semua role.

**Endpoint:** `GET /api/roles`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Admin",
      "description": "Administrator dengan akses penuh",
      "is_active": true,
      "created_at": "2025-12-10T10:00:00.000Z",
      "updated_at": "2025-12-10T10:00:00.000Z"
    },
    {
      "id": 2,
      "name": "Manager",
      "description": "Manager dengan akses menengah",
      "is_active": true,
      "created_at": "2025-12-10T10:00:00.000Z",
      "updated_at": "2025-12-10T10:00:00.000Z"
    }
  ]
}
```

### 2. Get Role by ID
Mendapatkan detail role berdasarkan ID.

**Endpoint:** `GET /api/roles/:id`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Admin",
    "description": "Administrator dengan akses penuh",
    "is_active": true,
    "created_at": "2025-12-10T10:00:00.000Z",
    "updated_at": "2025-12-10T10:00:00.000Z"
  }
}
```

### 3. Create Role
Membuat role baru.

**Endpoint:** `POST /api/roles`

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "name": "Supervisor",
  "description": "Supervisor dengan akses khusus"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Role created successfully",
  "data": {
    "id": 4,
    "name": "Supervisor",
    "description": "Supervisor dengan akses khusus",
    "is_active": true,
    "created_at": "2025-12-10T10:00:00.000Z",
    "updated_at": "2025-12-10T10:00:00.000Z"
  }
}
```

### 4. Update Role
Mengupdate role yang sudah ada.

**Endpoint:** `PUT /api/roles/:id`

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "name": "Admin",
  "description": "Administrator dengan akses penuh ke semua fitur",
  "is_active": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Role updated successfully",
  "data": {
    "id": 1,
    "name": "Admin",
    "description": "Administrator dengan akses penuh ke semua fitur",
    "is_active": true,
    "created_at": "2025-12-10T10:00:00.000Z",
    "updated_at": "2025-12-10T11:00:00.000Z"
  }
}
```

### 5. Delete Role
Menghapus role.

**Endpoint:** `DELETE /api/roles/:id`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "message": "Role deleted successfully"
}
```

### 6. Get Role Menu Access
Mendapatkan semua menu yang bisa diakses oleh role tertentu beserta permission-nya.

**Endpoint:** `GET /api/roles/:id/menu-access`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "role": {
      "id": 2,
      "name": "Manager",
      "description": "Manager dengan akses menengah",
      "is_active": true
    },
    "menu_access": [
      {
        "id": 1,
        "role_id": 2,
        "menu_id": 1,
        "can_view": true,
        "can_create": true,
        "can_update": true,
        "can_delete": false,
        "menu_name": "Menu 1",
        "menu_url": "/menu-1",
        "created_at": "2025-12-10T10:00:00.000Z",
        "updated_at": "2025-12-10T10:00:00.000Z"
      }
    ]
  }
}
```

### 7. Assign Menu Access to Role
Memberikan akses menu ke role dengan permission tertentu.

**Endpoint:** `POST /api/roles/menu-access`

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "role_id": 2,
  "menu_id": 5,
  "can_view": true,
  "can_create": true,
  "can_update": false,
  "can_delete": false
}
```

**Response:**
```json
{
  "success": true,
  "message": "Menu access assigned to role successfully",
  "data": {
    "id": 10,
    "role_id": 2,
    "menu_id": 5,
    "can_view": true,
    "can_create": true,
    "can_update": false,
    "can_delete": false,
    "created_at": "2025-12-10T10:00:00.000Z",
    "updated_at": "2025-12-10T10:00:00.000Z"
  }
}
```

### 8. Remove Menu Access from Role
Menghapus akses menu dari role.

**Endpoint:** `DELETE /api/roles/:role_id/menu-access/:menu_id`

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "message": "Menu access removed from role successfully"
}
```

---

## Common Response Format

Semua response mengikuti format standar:

### Success Response
```json
{
  "success": true,
  "message": "Operation successful message",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message description"
}
```

---

## Error Handling

### HTTP Status Codes

| Status Code | Meaning |
|-------------|---------|
| 200 | OK - Request berhasil |
| 201 | Created - Resource berhasil dibuat |
| 400 | Bad Request - Request tidak valid |
| 401 | Unauthorized - Token tidak ada atau tidak valid |
| 403 | Forbidden - Tidak memiliki akses |
| 404 | Not Found - Resource tidak ditemukan |
| 409 | Conflict - Data sudah ada (duplicate) |
| 500 | Internal Server Error - Error di server |

### Error Examples

**401 Unauthorized:**
```json
{
  "success": false,
  "message": "Access token required"
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

**404 Not Found:**
```json
{
  "success": false,
  "message": "Menu not found"
}
```

**409 Conflict:**
```json
{
  "success": false,
  "message": "Role name already exists"
}
```

---

## Demo Users

Gunakan credentials berikut untuk testing:

| Username | Password | Role(s) | Description |
|----------|----------|---------|-------------|
| admin | password123 | Admin | Full access ke semua menu |
| manager1 | password123 | Manager | Access ke Menu 1 dan Menu 2 |
| staff1 | password123 | Staff | Access ke Menu 3 only |
| multiRole | password123 | Manager & Staff | Multiple roles untuk testing role selection |

---

## Testing Flow

### 1. Login dengan Single Role (admin)
```bash
POST http://localhost:3000/api/auth/login
{
  "username": "admin",
  "password": "password123"
}
```
Response akan langsung berisi token dan menu.

### 2. Login dengan Multiple Roles (multiRole)
```bash
POST http://localhost:3000/api/auth/login
{
  "username": "multiRole",
  "password": "password123"
}
```
Response akan berisi list roles. Kemudian pilih role:
```bash
POST http://localhost:3000/api/auth/select-role
{
  "employee_id": 4,
  "role_id": 2
}
```

### 3. Access Protected Endpoint
Gunakan token dari response login:
```bash
GET http://localhost:3000/api/auth/profile
Headers:
  Authorization: Bearer {your_token_here}
```

---

## Notes

- Semua endpoint kecuali `/api/auth/login` dan `/api/auth/select-role` memerlukan JWT token
- Token expires dalam 24 jam (configurable di .env)
- Menu structure mendukung unlimited levels (hierarchical)
- Soft delete diimplementasikan dengan field `is_active`
- Password di-hash menggunakan bcrypt dengan salt rounds 10
