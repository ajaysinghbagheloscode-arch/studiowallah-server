import express from "express";
import { addProductVariant, createProduct, deleteProduct, getProductById, getProducts, removeProductVariant, updateProduct } from "../controllers/productController.js";
import { upload } from "../middlewares/multer.js";

const router = express.Router();

router.post('/',upload.array('images',10),createProduct);
router.get('/',getProducts);
router.get('/:id',getProductById);
router.put('/:id',upload.array('images',10),updateProduct);
router.delete('/:id',deleteProduct);

// Product Variant Routes
router.put('/variant/:id',upload.array('images',10),addProductVariant);
router.delete('/variant/:id/:variantId',removeProductVariant);

// Review Routes

export default router;