# Entity Relationship Diagram (ERD)

## Database Schema untuk Employee Management & Access Control System

### Entities

#### 1. **employees** (Tabel Karyawan)
- `id` (SERIAL PRIMARY KEY)
- `username` (VARCHAR(100) UNIQUE NOT NULL)
- `password` (VARCHAR(255) NOT NULL) - hashed password
- `name` (VARCHAR(200) NOT NULL)
- `email` (VARCHAR(200) UNIQUE NOT NULL)
- `is_active` (BOOLEAN DEFAULT true)
- `created_at` (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)

#### 2. **roles** (Tabel Jabatan/Role)
- `id` (SERIAL PRIMARY KEY)
- `name` (VARCHAR(100) UNIQUE NOT NULL) - e.g., "Admin", "Manager", "Staff"
- `description` (TEXT)
- `is_active` (BOOLEAN DEFAULT true)
- `created_at` (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)

#### 3. **employee_roles** (Tabel Relasi Karyawan dengan Role - Many-to-Many)
- `id` (SERIAL PRIMARY KEY)
- `employee_id` (INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE)
- `role_id` (INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE)
- `created_at` (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- UNIQUE CONSTRAINT pada (employee_id, role_id)

#### 4. **menus** (Tabel Menu - Hierarchical/Tree Structure)
- `id` (SERIAL PRIMARY KEY)
- `name` (VARCHAR(100) NOT NULL)
- `parent_id` (INTEGER REFERENCES menus(id) ON DELETE CASCADE) - NULL untuk root menu
- `url` (VARCHAR(255)) - URL/route menu
- `icon` (VARCHAR(100)) - icon name
- `order_number` (INTEGER DEFAULT 0) - untuk sorting
- `is_active` (BOOLEAN DEFAULT true)
- `created_at` (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)

#### 5. **role_menu_access** (Tabel Access Control - Role memiliki akses ke Menu mana saja)
- `id` (SERIAL PRIMARY KEY)
- `role_id` (INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE)
- `menu_id` (INTEGER NOT NULL REFERENCES menus(id) ON DELETE CASCADE)
- `can_view` (BOOLEAN DEFAULT true)
- `can_create` (BOOLEAN DEFAULT false)
- `can_update` (BOOLEAN DEFAULT false)
- `can_delete` (BOOLEAN DEFAULT false)
- `created_at` (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
- UNIQUE CONSTRAINT pada (role_id, menu_id)

### Relationships

1. **employees ↔ roles** (Many-to-Many melalui employee_roles)
   - Satu karyawan bisa memiliki banyak role (jabatan ganda)
   - Satu role bisa dimiliki banyak karyawan

2. **menus ↔ menus** (Self-Referencing untuk Hierarchical Structure)
   - Menu bisa memiliki parent menu (parent_id)
   - Menu dengan parent_id = NULL adalah root menu
   - Mendukung unlimited levels

3. **roles ↔ menus** (Many-to-Many melalui role_menu_access)
   - Satu role bisa memiliki akses ke banyak menu
   - Satu menu bisa diakses oleh banyak role
   - Dengan permission detail (can_view, can_create, can_update, can_delete)

### ERD Diagram (Text Representation)

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│   employees     │         │  employee_roles  │         │     roles       │
├─────────────────┤         ├──────────────────┤         ├─────────────────┤
│ id (PK)         │◄────────│ id (PK)          │────────►│ id (PK)         │
│ username        │         │ employee_id (FK) │         │ name            │
│ password        │         │ role_id (FK)     │         │ description     │
│ name            │         │ created_at       │         │ is_active       │
│ email           │         └──────────────────┘         │ created_at      │
│ is_active       │                                      │ updated_at      │
│ created_at      │                                      └─────────────────┘
│ updated_at      │                                              │
└─────────────────┘                                              │
                                                                 │
                                                                 │
┌─────────────────┐         ┌──────────────────┐                │
│     menus       │         │role_menu_access  │                │
├─────────────────┤         ├──────────────────┤                │
│ id (PK)         │◄────────│ id (PK)          │◄───────────────┘
│ name            │         │ role_id (FK)     │
│ parent_id (FK)  │─┐       │ menu_id (FK)     │
│ url             │ │       │ can_view         │
│ icon            │ │       │ can_create       │
│ order_number    │ │       │ can_update       │
│ is_active       │ │       │ can_delete       │
│ created_at      │ │       │ created_at       │
│ updated_at      │ │       │ updated_at       │
└─────────────────┘ │       └──────────────────┘
         ▲          │
         └──────────┘
      (Self Reference)
```

### Use Cases Flow

#### 1. Login Process
1. User memasukkan username & password
2. System validasi credentials di tabel `employees`
3. System mengambil semua role user dari `employee_roles` join dengan `roles`
4. Jika user memiliki > 1 role, system meminta user memilih role
5. System generate JWT token dengan payload: employee_id, role_id yang dipilih
6. Return token ke client

#### 2. Get Menu After Login
1. Client send request dengan JWT token
2. System extract role_id dari token
3. System query menu dari `role_menu_access` join dengan `menus`
4. Filter menu yang can_view = true
5. Build hierarchical menu structure berdasarkan parent_id
6. Return menu tree ke client

#### 3. Menu Management
1. Admin dapat CRUD menu di tabel `menus`
2. Menu dapat memiliki parent_id untuk membuat hierarchy
3. Unlimited level didukung melalui recursive query

#### 4. Access Management
1. Admin dapat assign menu ke role di tabel `role_menu_access`
2. Set permission (can_view, can_create, can_update, can_delete)
3. Role secara otomatis dapat mengakses menu sesuai permission

### Indexes (untuk Performance)

```sql
-- Indexes untuk faster query
CREATE INDEX idx_employee_roles_employee_id ON employee_roles(employee_id);
CREATE INDEX idx_employee_roles_role_id ON employee_roles(role_id);
CREATE INDEX idx_menus_parent_id ON menus(parent_id);
CREATE INDEX idx_role_menu_access_role_id ON role_menu_access(role_id);
CREATE INDEX idx_role_menu_access_menu_id ON role_menu_access(menu_id);
```

### Notes

- Password di-hash menggunakan bcrypt sebelum disimpan
- JWT token expired setelah 24 jam (configurable)
- Soft delete bisa diimplementasikan dengan field `is_active`
- Hierarchical menu menggunakan Adjacency List pattern (parent_id)
