import express from "express";
import { 
  createProduct, 
  deleteProduct, 
  FilterProducts, 
  getProductById, 
  getProducts, 
  getSearchProducts, 
  updateProduct,
  addProductImages,
  removeProductImages,
  getProductBySlug
} from "../controllers/productController.js";
import { upload } from "../middlewares/multer.js";

const router = express.Router();
const options = [
  { name: "images", maxCount: 10 },
  { name: "pdf", maxCount: 1 },
];

// Product Routes
router.post('/', upload.fields(options), createProduct);
router.get('/', getProducts);
router.get('/search', getSearchProducts);
router.get('/:id', getProductById);
router.put('/:id', upload.array('images', 10), updateProduct);
router.delete('/:id', deleteProduct);
router.post('/filter', FilterProducts);
router.put('/:id/images/add', upload.array('images', 10), addProductImages);
router.delete('/:id/images/remove', removeProductImages);
router.get('/slug/:slug', getProductBySlug);

export default router;