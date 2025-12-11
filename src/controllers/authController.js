import bcrypt from 'bcrypt';
import { findByUsername, findById, getEmployeeRoles } from '../models/employeeModel.js';
import { getMenusByRoleId } from '../models/menuModel.js';
import { generateToken } from '../middlewares/auth.js';
import { buildMenuTree } from '../utils/menuBuilder.js';

/**
 * Login - Step 1: Validate credentials and return available roles
 */
export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validation
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required'
      });
    }

    // Find employee by username
    const employee = await findByUsername(username);

    if (!employee) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password'
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, employee.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password'
      });
    }

    // Get employee roles
    const roles = await getEmployeeRoles(employee.id);

    if (roles.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'No roles assigned to this employee'
      });
    }

    // If employee has only one role, auto-select it and return token + menu
    if (roles.length === 1) {
      const role = roles[0];
      const token = generateToken({
        employee_id: employee.id,
        username: employee.username,
        role_id: role.id,
        role_name: role.name
      });

      // Get menus for this role
      const menus = await getMenusByRoleId(role.id);
      const menuTree = buildMenuTree(menus);

      return res.json({
        success: true,
        message: 'Login successful',
        data: {
          token,
          employee: {
            id: employee.id,
            username: employee.username,
            name: employee.name,
            email: employee.email
          },
          role: {
            id: role.id,
            name: role.name,
            description: role.description
          },
          menus: menuTree
        }
      });
    }

    // If employee has multiple roles, return roles for selection
    return res.json({
      success: true,
      message: 'Multiple roles detected. Please select a role.',
      data: {
        employee: {
          id: employee.id,
          username: employee.username,
          name: employee.name,
          email: employee.email
        },
        roles: roles,
        requireRoleSelection: true
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Select Role - Step 2: For employees with multiple roles
 */
export const selectRole = async (req, res) => {
  try {
    const { employee_id, role_id } = req.body;

    // Validation
    if (!employee_id || !role_id) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID and Role ID are required'
      });
    }

    // Verify employee exists
    const employee = await findById(employee_id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    // Get employee roles and verify the selected role
    const roles = await getEmployeeRoles(employee_id);
    const selectedRole = roles.find(r => r.id === parseInt(role_id));

    if (!selectedRole) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this role'
      });
    }

    // Generate token with selected role
    const token = generateToken({
      employee_id: employee.id,
      username: employee.username,
      role_id: selectedRole.id,
      role_name: selectedRole.name
    });

    // Get menus for selected role
    const menus = await getMenusByRoleId(selectedRole.id);
    const menuTree = buildMenuTree(menus);

    return res.json({
      success: true,
      message: 'Role selected successfully',
      data: {
        token,
        employee: {
          id: employee.id,
          username: employee.username,
          name: employee.name,
          email: employee.email
        },
        role: {
          id: selectedRole.id,
          name: selectedRole.name,
          description: selectedRole.description
        },
        menus: menuTree
      }
    });

  } catch (error) {
    console.error('Select role error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

/**
 * Get Current User Profile
 */
export const getProfile = async (req, res) => {
  try {
    const { employee_id, role_id } = req.user;

    const employee = await findById(employee_id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    // Get menus for current role
    const menus = await getMenusByRoleId(role_id);
    const menuTree = buildMenuTree(menus);

    return res.json({
      success: true,
      data: {
        employee,
        role: {
          id: req.user.role_id,
          name: req.user.role_name
        },
        menus: menuTree
      }
    });

  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};
