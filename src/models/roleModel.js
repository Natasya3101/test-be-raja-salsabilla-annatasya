import pool from '../config/database.js';

export const getAllRoles = async () => {
  const query = 'SELECT * FROM roles WHERE is_active = true ORDER BY name';
  const result = await pool.query(query);
  return result.rows;
};

export const getRoleById = async (id) => {
  const query = 'SELECT * FROM roles WHERE id = $1';
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

export const createRole = async (name, description) => {
  const query = `
    INSERT INTO roles (name, description)
    VALUES ($1, $2)
    RETURNING *
  `;
  const result = await pool.query(query, [name, description]);
  return result.rows[0];
};

export const updateRole = async (id, name, description, isActive) => {
  const query = `
    UPDATE roles
    SET name = $2, description = $3, is_active = $4
    WHERE id = $1
    RETURNING *
  `;
  const result = await pool.query(query, [id, name, description, isActive]);
  return result.rows[0];
};

export const deleteRole = async (id) => {
  const query = 'DELETE FROM roles WHERE id = $1 RETURNING *';
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

export const getRoleMenuAccess = async (roleId) => {
  const query = `
    SELECT
      rma.*,
      m.name as menu_name,
      m.url as menu_url
    FROM role_menu_access rma
    INNER JOIN menus m ON rma.menu_id = m.id
    WHERE rma.role_id = $1
    ORDER BY m.order_number
  `;
  const result = await pool.query(query, [roleId]);
  return result.rows;
};

export const assignMenuToRole = async (roleId, menuId, canView, canCreate, canUpdate, canDelete) => {
  const query = `
    INSERT INTO role_menu_access (role_id, menu_id, can_view, can_create, can_update, can_delete)
    VALUES ($1, $2, $3, $4, $5, $6)
    ON CONFLICT (role_id, menu_id)
    DO UPDATE SET
      can_view = $3,
      can_create = $4,
      can_update = $5,
      can_delete = $6
    RETURNING *
  `;
  const result = await pool.query(query, [roleId, menuId, canView, canCreate, canUpdate, canDelete]);
  return result.rows[0];
};

export const removeMenuFromRole = async (roleId, menuId) => {
  const query = 'DELETE FROM role_menu_access WHERE role_id = $1 AND menu_id = $2 RETURNING *';
  const result = await pool.query(query, [roleId, menuId]);
  return result.rows[0];
};
