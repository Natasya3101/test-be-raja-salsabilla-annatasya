import {
  getAllRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
  getRoleMenuAccess,
  assignMenuToRole,
  removeMenuFromRole
} from '../models/roleModel.js';

/**
 * Get all roles
 */
export const getRoles = async (req, res) => {
  try {
    const roles = await getAllRoles();

    return res.json({
      success: true,
      data: roles
    });

  } catch (error) {
    console.error('Get roles error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get role by ID
 */
export const getRoleByIdController = async (req, res) => {
  try {
    const { id } = req.params;

    const role = await getRoleById(id);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'Role not found'
      });
    }

    return res.json({
      success: true,
      data: role
    });

  } catch (error) {
    console.error('Get role by ID error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Create new role
 */
export const createRoleController = async (req, res) => {
  try {
    const { name, description } = req.body;

    // Validation
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Role name is required'
      });
    }

    const newRole = await createRole(name, description);

    return res.status(201).json({
      success: true,
      message: 'Role created successfully',
      data: newRole
    });

  } catch (error) {
    console.error('Create role error:', error);

    // Handle unique constraint violation
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Role name already exists'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Update role
 */
export const updateRoleController = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, is_active } = req.body;

    // Check if role exists
    const existingRole = await getRoleById(id);
    if (!existingRole) {
      return res.status(404).json({
        success: false,
        message: 'Role not found'
      });
    }

    const updatedRole = await updateRole(
      id,
      name || existingRole.name,
      description !== undefined ? description : existingRole.description,
      is_active !== undefined ? is_active : existingRole.is_active
    );

    return res.json({
      success: true,
      message: 'Role updated successfully',
      data: updatedRole
    });

  } catch (error) {
    console.error('Update role error:', error);

    // Handle unique constraint violation
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Role name already exists'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Delete role
 */
export const deleteRoleController = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if role exists
    const existingRole = await getRoleById(id);
    if (!existingRole) {
      return res.status(404).json({
        success: false,
        message: 'Role not found'
      });
    }

    await deleteRole(id);

    return res.json({
      success: true,
      message: 'Role deleted successfully'
    });

  } catch (error) {
    console.error('Delete role error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get role menu access
 */
export const getRoleMenuAccessController = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if role exists
    const role = await getRoleById(id);
    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'Role not found'
      });
    }

    const menuAccess = await getRoleMenuAccess(id);

    return res.json({
      success: true,
      data: {
        role,
        menu_access: menuAccess
      }
    });

  } catch (error) {
    console.error('Get role menu access error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Assign menu access to role
 */
export const assignMenuToRoleController = async (req, res) => {
  try {
    const { role_id, menu_id, can_view, can_create, can_update, can_delete } = req.body;

    // Validation
    if (!role_id || !menu_id) {
      return res.status(400).json({
        success: false,
        message: 'Role ID and Menu ID are required'
      });
    }

    // Check if role exists
    const role = await getRoleById(role_id);
    if (!role) {
      return res.status(404).json({
        success: false,
        message: 'Role not found'
      });
    }

    const menuAccess = await assignMenuToRole(
      role_id,
      menu_id,
      can_view !== undefined ? can_view : true,
      can_create !== undefined ? can_create : false,
      can_update !== undefined ? can_update : false,
      can_delete !== undefined ? can_delete : false
    );

    return res.status(201).json({
      success: true,
      message: 'Menu access assigned to role successfully',
      data: menuAccess
    });

  } catch (error) {
    console.error('Assign menu to role error:', error);

    // Handle foreign key violation (menu not found)
    if (error.code === '23503') {
      return res.status(404).json({
        success: false,
        message: 'Menu not found'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Remove menu access from role
 */
export const removeMenuFromRoleController = async (req, res) => {
  try {
    const { role_id, menu_id } = req.params;

    const deleted = await removeMenuFromRole(role_id, menu_id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Menu access not found for this role'
      });
    }

    return res.json({
      success: true,
      message: 'Menu access removed from role successfully'
    });

  } catch (error) {
    console.error('Remove menu from role error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};
