import pool from '../config/database.js';

export const findByUsername = async (username) => {
  const query = 'SELECT * FROM employees WHERE username = $1 AND is_active = true';
  const result = await pool.query(query, [username]);
  return result.rows[0];
};

export const findById = async (id) => {
  const query = 'SELECT id, username, name, email, is_active FROM employees WHERE id = $1';
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

export const getEmployeeRoles = async (employeeId) => {
  const query = `
    SELECT r.id, r.name, r.description
    FROM roles r
    INNER JOIN employee_roles er ON r.id = er.role_id
    WHERE er.employee_id = $1 AND r.is_active = true
  `;
  const result = await pool.query(query, [employeeId]);
  return result.rows;
};

export const createEmployee = async (username, password, name, email) => {
  const query = `
    INSERT INTO employees (username, password, name, email)
    VALUES ($1, $2, $3, $4)
    RETURNING id, username, name, email, is_active, created_at
  `;
  const result = await pool.query(query, [username, password, name, email]);
  return result.rows[0];
};

export const assignRole = async (employeeId, roleId) => {
  const query = `
    INSERT INTO employee_roles (employee_id, role_id)
    VALUES ($1, $2)
    ON CONFLICT (employee_id, role_id) DO NOTHING
    RETURNING *
  `;
  const result = await pool.query(query, [employeeId, roleId]);
  return result.rows[0];
};
