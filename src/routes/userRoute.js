import { Router } from "express";
import { deleteUser, getAllUsers, getUserById, updateUser, updateUserPassword } from "../controllers/userController.js";

const router = Router();

router.get('/',getAllUsers);
router.get('/:id',getUserById);
router.put('/',updateUser);
router.put('/password',updateUserPassword);
router.delete('/',deleteUser);


export default router;