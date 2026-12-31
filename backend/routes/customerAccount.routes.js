import express from "express";
import { protect } from "../middleware/auth.middleware.js";

import {
  registerCustomer,
  getCustomerProfile,
  updateCustomerProfile,
  addCustomerAddress,
  updateCustomerAddress,
  deleteCustomerAddress,
  getCustomerOrders,
  getCustomerOrder,
} from "../controllers/customerAccount.controller.js";

const router = express.Router();

router.post("/register", registerCustomer);

router.use(protect);

router.get("/profile", getCustomerProfile);
router.patch("/profile", updateCustomerProfile);

router.post("/addresses", addCustomerAddress);
router.patch("/addresses/:addressId", updateCustomerAddress);
router.delete("/addresses/:addressId", deleteCustomerAddress);

router.get("/orders", getCustomerOrders);
router.get("/orders/:orderId", getCustomerOrder);

export default router;