import {
  getAllMenus,
  getMenuById,
  createMenu,
  updateMenu,
  deleteMenu
} from '../models/menuModel.js';
import { buildMenuTree } from '../utils/menuBuilder.js';

/**
 * Get all menus (hierarchical)
 */
export const getMenus = async (req, res) => {
  try {
    const menus = await getAllMenus();

    // Add default permissions for display purposes
    const menusWithPermissions = menus.map(menu => ({
      ...menu,
      can_view: true,
      can_create: true,
      can_update: true,
      can_delete: true
    }));

    const menuTree = buildMenuTree(menusWithPermissions);

    return res.json({
      success: true,
      data: {
        menus: menuTree,
        flat: menus
      }
    });

  } catch (error) {
    console.error('Get menus error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get menu by ID
 */
export const getMenuByIdController = async (req, res) => {
  try {
    const { id } = req.params;

    const menu = await getMenuById(id);

    if (!menu) {
      return res.status(404).json({
        success: false,
        message: 'Menu not found'
      });
    }

    return res.json({
      success: true,
      data: menu
    });

  } catch (error) {
    console.error('Get menu by ID error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Create new menu
 */
export const createMenuController = async (req, res) => {
  try {
    const { name, parent_id, url, icon, order_number } = req.body;

    // Validation
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Menu name is required'
      });
    }

    // If parent_id is provided, verify it exists
    if (parent_id) {
      const parentMenu = await getMenuById(parent_id);
      if (!parentMenu) {
        return res.status(404).json({
          success: false,
          message: 'Parent menu not found'
        });
      }
    }

    const newMenu = await createMenu(name, parent_id || null, url, icon, order_number);

    return res.status(201).json({
      success: true,
      message: 'Menu created successfully',
      data: newMenu
    });

  } catch (error) {
    console.error('Create menu error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Update menu
 */
export const updateMenuController = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, parent_id, url, icon, order_number, is_active } = req.body;

    // Check if menu exists
    const existingMenu = await getMenuById(id);
    if (!existingMenu) {
      return res.status(404).json({
        success: false,
        message: 'Menu not found'
      });
    }

    // Prevent self-referencing
    if (parent_id && parseInt(parent_id) === parseInt(id)) {
      return res.status(400).json({
        success: false,
        message: 'Menu cannot be its own parent'
      });
    }

    // If parent_id is provided, verify it exists
    if (parent_id) {
      const parentMenu = await getMenuById(parent_id);
      if (!parentMenu) {
        return res.status(404).json({
          success: false,
          message: 'Parent menu not found'
        });
      }
    }

    const updatedMenu = await updateMenu(
      id,
      name || existingMenu.name,
      parent_id !== undefined ? parent_id : existingMenu.parent_id,
      url !== undefined ? url : existingMenu.url,
      icon !== undefined ? icon : existingMenu.icon,
      order_number !== undefined ? order_number : existingMenu.order_number,
      is_active !== undefined ? is_active : existingMenu.is_active
    );

    return res.json({
      success: true,
      message: 'Menu updated successfully',
      data: updatedMenu
    });

  } catch (error) {
    console.error('Update menu error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Delete menu
 */
export const deleteMenuController = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if menu exists
    const existingMenu = await getMenuById(id);
    if (!existingMenu) {
      return res.status(404).json({
        success: false,
        message: 'Menu not found'
      });
    }

    await deleteMenu(id);

    return res.json({
      success: true,
      message: 'Menu deleted successfully (including all child menus)'
    });

  } catch (error) {
    console.error('Delete menu error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};
