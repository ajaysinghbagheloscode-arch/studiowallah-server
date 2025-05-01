import express from 'express';
import { createSubCategory, deleteSubCategory, getAllSubCategories, getSubCategoryById, updateSubCategory } from '../controllers/subCategoryController.js';
const router = express.Router();

router.post('/', createSubCategory);
router.get('/:categoryId', getAllSubCategories);
router.get('/single/:id', getSubCategoryById);
router.put('/:id', updateSubCategory);
router.delete('/:id', deleteSubCategory);

export default router;
