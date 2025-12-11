import express from 'express';
import {
  getRoles,
  getRoleByIdController,
  createRoleController,
  updateRoleController,
  deleteRoleController,
  getRoleMenuAccessController,
  assignMenuToRoleController,
  removeMenuFromRoleController
} from '../controllers/roleController.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();

// All role routes are protected
router.use(authenticateToken);

// Role CRUD
router.get('/', getRoles);
router.get('/:id', getRoleByIdController);
router.post('/', createRoleController);
router.put('/:id', updateRoleController);
router.delete('/:id', deleteRoleController);

// Role menu access management
router.get('/:id/menu-access', getRoleMenuAccessController);
router.post('/menu-access', assignMenuToRoleController);
router.delete('/:role_id/menu-access/:menu_id', removeMenuFromRoleController);

export default router;
