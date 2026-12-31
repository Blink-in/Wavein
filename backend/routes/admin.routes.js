import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { requirePlatformAdmin } from "../middleware/platformAdmin.middleware.js";

import {
  getAdminOverview,
  getAdminUsers,
  updateAdminUserStatus,
  getAdminStores,
  updateAdminStoreStatus,
  getAdminOrders,
} from "../controllers/admin.controller.js";

const router = express.Router();

router.use(protect, requirePlatformAdmin);

router.get("/overview", getAdminOverview);

router.get("/users", getAdminUsers);
router.patch("/users/:userId/status", updateAdminUserStatus);

router.get("/stores", getAdminStores);
router.patch("/stores/:storeId/status", updateAdminStoreStatus);

router.get("/orders", getAdminOrders);

export default router;