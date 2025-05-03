import { Router } from "express";
import { getCurrentUser, login, logout, register, verifyOtp } from "../controllers/authController";

const router=Router();

router.get('/',getCurrentUser);   //TODO: add middleware
router.post('/register',register);
router.post('/login',login);
router.post('/logout',logout);
router.post('/verify',verifyOtp);


export default router;