import { Router } from "express";
import { createOrder, deleteOrder, getAllOrders, getOrderById, getUserOrders, updateOrder } from "../controllers/orderController.js";
import authenticate from "../middlewares/authMiddleware.js";

const router = Router();

router.post('/',createOrder);
router.get('/',getAllOrders);
router.get('/:id',getOrderById);
router.get('/user',getUserOrders);
router.put('/:id',updateOrder);
router.delete('/:id',deleteOrder);

export default router;