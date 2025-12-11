# Entity Relationship Diagram (ERD) - Visual

ERD untuk Employee Management System dengan visualisasi Mermaid.

## ERD Diagram

```mermaid
erDiagram
    employees ||--o{ employee_roles : "has"
    roles ||--o{ employee_roles : "assigned to"
    roles ||--o{ role_menu_access : "has access to"
    menus ||--o{ role_menu_access : "accessed by"
    menus ||--o{ menus : "parent of"

    employees {
        serial id PK
        varchar username UK
        varchar password
        varchar name
        varchar email UK
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    roles {
        serial id PK
        varchar name UK
        text description
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    employee_roles {
        serial id PK
        integer employee_id FK
        integer role_id FK
        timestamp created_at
    }

    menus {
        serial id PK
        varchar name
        integer parent_id FK
        varchar url
        varchar icon
        integer order_number
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    role_menu_access {
        serial id PK
        integer role_id FK
        integer menu_id FK
        boolean can_view
        boolean can_create
        boolean can_update
        boolean can_delete
        timestamp created_at
        timestamp updated_at
    }
```

## Table Relationships

### 1. employees ↔ employee_roles ↔ roles (Many-to-Many)
- **Relationship:** Satu employee bisa memiliki banyak roles, satu role bisa dimiliki banyak employees
- **Junction Table:** employee_roles
- **Use Case:** Karyawan dengan jabatan ganda (misal: Manager sekaligus Staff)

### 2. menus ↔ menus (Self-Referencing / Hierarchical)
- **Relationship:** Menu bisa memiliki parent menu lain
- **Foreign Key:** parent_id references menus(id)
- **Use Case:** Multi-level menu structure (unlimited depth)
- **Example:**
  ```
  Menu 1 (parent_id = NULL)
  ├── Menu 1.1 (parent_id = 1)
  ├── Menu 1.2 (parent_id = 1)
  │   ├── Menu 1.2.1 (parent_id = 3)
  │   └── Menu 1.2.2 (parent_id = 3)
  ```

### 3. roles ↔ role_menu_access ↔ menus (Many-to-Many)
- **Relationship:** Satu role bisa akses banyak menus, satu menu bisa diakses banyak roles
- **Junction Table:** role_menu_access
- **Additional Attributes:** can_view, can_create, can_update, can_delete
- **Use Case:** Role-based access control dengan granular permissions

## Data Flow

### Login Flow
```mermaid
sequenceDiagram
    participant U as User
    participant A as Auth API
    participant E as employees
    participant ER as employee_roles
    participant R as roles

    U->>A: POST /login (username, password)
    A->>E: Find employee by username
    E-->>A: Return employee data
    A->>A: Verify password (bcrypt)
    A->>ER: Get employee roles
    ER->>R: Join with roles table
    R-->>A: Return roles list
    alt Single Role
        A-->>U: Return token + menus
    else Multiple Roles
        A-->>U: Return roles list
        U->>A: POST /select-role
        A-->>U: Return token + menus
    end
```

### Get Menu Flow
```mermaid
sequenceDiagram
    participant U as User
    participant A as Auth API
    participant RMA as role_menu_access
    participant M as menus

    U->>A: GET /profile (with JWT token)
    A->>A: Verify JWT & extract role_id
    A->>RMA: Get menu access by role_id
    RMA->>M: Join with menus table
    M-->>A: Return flat menu list
    A->>A: Build hierarchical tree
    A-->>U: Return menu tree structure
```

## Indexes

Untuk optimasi query performance:

```sql
-- employee_roles indexes
CREATE INDEX idx_employee_roles_employee_id ON employee_roles(employee_id);
CREATE INDEX idx_employee_roles_role_id ON employee_roles(role_id);

-- menus indexes
CREATE INDEX idx_menus_parent_id ON menus(parent_id);

-- role_menu_access indexes
CREATE INDEX idx_role_menu_access_role_id ON role_menu_access(role_id);
CREATE INDEX idx_role_menu_access_menu_id ON role_menu_access(menu_id);
```

## Constraints

### Primary Keys
- All tables have `id` as PRIMARY KEY with SERIAL type

### Unique Constraints
- `employees.username` - UNIQUE
- `employees.email` - UNIQUE
- `roles.name` - UNIQUE
- `employee_roles(employee_id, role_id)` - UNIQUE combination
- `role_menu_access(role_id, menu_id)` - UNIQUE combination

### Foreign Keys with CASCADE
- `employee_roles.employee_id` → `employees.id` ON DELETE CASCADE
- `employee_roles.role_id` → `roles.id` ON DELETE CASCADE
- `menus.parent_id` → `menus.id` ON DELETE CASCADE
- `role_menu_access.role_id` → `roles.id` ON DELETE CASCADE
- `role_menu_access.menu_id` → `menus.id` ON DELETE CASCADE

**CASCADE behavior:** Ketika parent record dihapus, semua child records yang terkait juga akan dihapus otomatis.

## Sample Data Structure

### employees
| id | username | name | email |
|----|----------|------|-------|
| 1 | admin | Admin User | admin@company.com |
| 4 | multiRole | Multi Role User | multirole@company.com |

### roles
| id | name | description |
|----|------|-------------|
| 1 | Admin | Administrator dengan akses penuh |
| 2 | Manager | Manager dengan akses menengah |
| 3 | Staff | Staff dengan akses terbatas |

### employee_roles
| employee_id | role_id | Description |
|-------------|---------|-------------|
| 1 | 1 | Admin user has Admin role |
| 4 | 2 | MultiRole user has Manager role |
| 4 | 3 | MultiRole user has Staff role |

### menus (simplified)
| id | name | parent_id |
|----|------|-----------|
| 1 | Menu 1 | NULL |
| 2 | Menu 1.1 | 1 |
| 3 | Menu 1.2 | 1 |
| 5 | Menu 1.2.1 | 3 |

### role_menu_access (simplified)
| role_id | menu_id | can_view | can_create | can_update | can_delete |
|---------|---------|----------|------------|------------|------------|
| 1 | 1 | true | true | true | true |
| 2 | 1 | true | true | true | false |
| 3 | 17 | true | false | false | false |

## Notes

1. **Password Security:** Passwords di-hash menggunakan bcrypt dengan salt rounds 10
2. **Soft Delete:** Implementasi dengan field `is_active` (bukan hard delete)
3. **Timestamps:** Auto-update `updated_at` menggunakan trigger PostgreSQL
4. **Menu Tree:** Menggunakan Adjacency List pattern untuk hierarchical structure
5. **Unlimited Depth:** Menu tree bisa memiliki level tanpa batas
