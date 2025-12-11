import express from 'express';
import {
  getMenus,
  getMenuByIdController,
  createMenuController,
  updateMenuController,
  deleteMenuController
} from '../controllers/menuController.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();

// All menu routes are protected
router.use(authenticateToken);

router.get('/', getMenus);
router.get('/:id', getMenuByIdController);
router.post('/', createMenuController);
router.put('/:id', updateMenuController);
router.delete('/:id', deleteMenuController);

export default router;
