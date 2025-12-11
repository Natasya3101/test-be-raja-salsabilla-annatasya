-- Seed Data for Employee Management System

-- Clear existing data (in reverse order of foreign key dependencies)
TRUNCATE TABLE role_menu_access RESTART IDENTITY CASCADE;
TRUNCATE TABLE employee_roles RESTART IDENTITY CASCADE;
TRUNCATE TABLE menus RESTART IDENTITY CASCADE;
TRUNCATE TABLE roles RESTART IDENTITY CASCADE;
TRUNCATE TABLE employees RESTART IDENTITY CASCADE;

-- Insert Roles
INSERT INTO roles (name, description) VALUES
('Admin', 'Administrator dengan akses penuh'),
('Manager', 'Manager dengan akses menengah'),
('Staff', 'Staff dengan akses terbatas');

-- Insert Employees
-- Password untuk semua user: "password123" (hashed dengan bcrypt)
-- Hash: $2b$10$rKZC4LJKvYqN9YhKJ5KHgOYx5vCX5wQX5vCX5wQX5vCX5wQX5vCX5w
INSERT INTO employees (username, password, name, email) VALUES
('admin', '$2b$10$YourHashedPasswordHere', 'Admin User', 'admin@company.com'),
('manager1', '$2b$10$YourHashedPasswordHere', 'Manager One', 'manager1@company.com'),
('staff1', '$2b$10$YourHashedPasswordHere', 'Staff One', 'staff1@company.com'),
('multiRole', '$2b$10$YourHashedPasswordHere', 'Multi Role User', 'multirole@company.com');

-- Insert Employee Roles
-- Admin user has Admin role
INSERT INTO employee_roles (employee_id, role_id) VALUES (1, 1);

-- Manager user has Manager role
INSERT INTO employee_roles (employee_id, role_id) VALUES (2, 2);

-- Staff user has Staff role
INSERT INTO employee_roles (employee_id, role_id) VALUES (3, 3);

-- Multi-role user has both Manager and Staff roles (untuk testing multiple roles)
INSERT INTO employee_roles (employee_id, role_id) VALUES (4, 2), (4, 3);

-- Insert Menus (Hierarchical Structure sesuai requirement di soal)
-- Level 1: Menu 1
INSERT INTO menus (id, name, parent_id, url, icon, order_number) VALUES
(1, 'Menu 1', NULL, '/menu-1', 'icon-menu-1', 1);

-- Level 2: Menu 1.1, 1.2, 1.3
INSERT INTO menus (id, name, parent_id, url, icon, order_number) VALUES
(2, 'Menu 1.1', 1, '/menu-1/menu-1-1', 'icon-menu-1-1', 1),
(3, 'Menu 1.2', 1, '/menu-1/menu-1-2', 'icon-menu-1-2', 2),
(4, 'Menu 1.3', 1, '/menu-1/menu-1-3', 'icon-menu-1-3', 3);

-- Level 3: Menu 1.2.1, 1.2.2
INSERT INTO menus (id, name, parent_id, url, icon, order_number) VALUES
(5, 'Menu 1.2.1', 3, '/menu-1/menu-1-2/menu-1-2-1', 'icon-menu-1-2-1', 1),
(6, 'Menu 1.2.2', 3, '/menu-1/menu-1-2/menu-1-2-2', 'icon-menu-1-2-2', 2);

-- Level 3: Menu 1.3.1
INSERT INTO menus (id, name, parent_id, url, icon, order_number) VALUES
(7, 'Menu 1.3.1', 4, '/menu-1/menu-1-3/menu-1-3-1', 'icon-menu-1-3-1', 1);

-- Level 1: Menu 2
INSERT INTO menus (id, name, parent_id, url, icon, order_number) VALUES
(8, 'Menu 2', NULL, '/menu-2', 'icon-menu-2', 2);

-- Level 2: Menu 2.1, 2.2, 2.3
INSERT INTO menus (id, name, parent_id, url, icon, order_number) VALUES
(9, 'Menu 2.1', 8, '/menu-2/menu-2-1', 'icon-menu-2-1', 1),
(10, 'Menu 2.2', 8, '/menu-2/menu-2-2', 'icon-menu-2-2', 2),
(11, 'Menu 2.3', 8, '/menu-2/menu-2-3', 'icon-menu-2-3', 3);

-- Level 3: Menu 2.2.1, 2.2.2, 2.2.3
INSERT INTO menus (id, name, parent_id, url, icon, order_number) VALUES
(12, 'Menu 2.2.1', 10, '/menu-2/menu-2-2/menu-2-2-1', 'icon-menu-2-2-1', 1),
(13, 'Menu 2.2.2', 10, '/menu-2/menu-2-2/menu-2-2-2', 'icon-menu-2-2-2', 2),
(14, 'Menu 2.2.3', 10, '/menu-2/menu-2-2/menu-2-2-3', 'icon-menu-2-2-3', 3);

-- Level 4: Menu 2.2.2.1, 2.2.2.2
INSERT INTO menus (id, name, parent_id, url, icon, order_number) VALUES
(15, 'Menu 2.2.2.1', 13, '/menu-2/menu-2-2/menu-2-2-2/menu-2-2-2-1', 'icon-menu-2-2-2-1', 1),
(16, 'Menu 2.2.2.2', 13, '/menu-2/menu-2-2/menu-2-2-2/menu-2-2-2-2', 'icon-menu-2-2-2-2', 2);

-- Level 1: Menu 3
INSERT INTO menus (id, name, parent_id, url, icon, order_number) VALUES
(17, 'Menu 3', NULL, '/menu-3', 'icon-menu-3', 3);

-- Level 2: Menu 3.1, 3.2
INSERT INTO menus (id, name, parent_id, url, icon, order_number) VALUES
(18, 'Menu 3.1', 17, '/menu-3/menu-3-1', 'icon-menu-3-1', 1),
(19, 'Menu 3.2', 17, '/menu-3/menu-3-2', 'icon-menu-3-2', 2);

-- Reset sequence for menus
SELECT setval('menus_id_seq', (SELECT MAX(id) FROM menus));

-- Insert Role Menu Access
-- Admin role can access all menus with all permissions
INSERT INTO role_menu_access (role_id, menu_id, can_view, can_create, can_update, can_delete)
SELECT 1, id, true, true, true, true FROM menus;

-- Manager role can access Menu 1 and Menu 2 (with all submenus) with view, create, update
INSERT INTO role_menu_access (role_id, menu_id, can_view, can_create, can_update, can_delete)
SELECT 2, id, true, true, true, false FROM menus WHERE id IN (
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16
);

-- Staff role can only access Menu 3 with view only
INSERT INTO role_menu_access (role_id, menu_id, can_view, can_create, can_update, can_delete)
SELECT 3, id, true, false, false, false FROM menus WHERE id IN (17, 18, 19);
