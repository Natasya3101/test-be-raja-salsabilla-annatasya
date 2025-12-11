import pool from '../config/database.js';

export const getMenusByRoleId = async (roleId) => {
  const query = `
    SELECT
      m.id,
      m.name,
      m.parent_id,
      m.url,
      m.icon,
      m.order_number,
      rma.can_view,
      rma.can_create,
      rma.can_update,
      rma.can_delete
    FROM menus m
    INNER JOIN role_menu_access rma ON m.id = rma.menu_id
    WHERE rma.role_id = $1 AND rma.can_view = true AND m.is_active = true
    ORDER BY m.parent_id NULLS FIRST, m.order_number
  `;
  const result = await pool.query(query, [roleId]);
  return result.rows;
};

export const getAllMenus = async () => {
  const query = `
    SELECT id, name, parent_id, url, icon, order_number, is_active, created_at, updated_at
    FROM menus
    ORDER BY parent_id NULLS FIRST, order_number
  `;
  const result = await pool.query(query);
  return result.rows;
};

export const getMenuById = async (id) => {
  const query = 'SELECT * FROM menus WHERE id = $1';
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

export const createMenu = async (name, parentId, url, icon, orderNumber) => {
  const query = `
    INSERT INTO menus (name, parent_id, url, icon, order_number)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `;
  const result = await pool.query(query, [name, parentId, url, icon, orderNumber || 0]);
  return result.rows[0];
};

export const updateMenu = async (id, name, parentId, url, icon, orderNumber, isActive) => {
  const query = `
    UPDATE menus
    SET name = $2, parent_id = $3, url = $4, icon = $5, order_number = $6, is_active = $7
    WHERE id = $1
    RETURNING *
  `;
  const result = await pool.query(query, [id, name, parentId, url, icon, orderNumber, isActive]);
  return result.rows[0];
};

export const deleteMenu = async (id) => {
  const query = 'DELETE FROM menus WHERE id = $1 RETURNING *';
  const result = await pool.query(query, [id]);
  return result.rows[0];
};
