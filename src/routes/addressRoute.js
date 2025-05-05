import { Router } from "express";
import { createAddress, deleteAddress, getAddressById, getAllAddresses, updateAddress } from "../controllers/addressController.js";

const router = Router();

router.get('/',getAllAddresses);
router.get('/:id',getAddressById);
router.post('/',createAddress);
router.put('/:id',updateAddress);
router.delete('/:id',deleteAddress);

export default router;