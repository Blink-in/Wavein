import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
  getProductVariants,
  updateProductVariants,
} from "../controllers/productVariant.controller.js";

const router = express.Router();

router.use(protect);

router.get("/:productId/variants", getProductVariants);
router.put("/:productId/variants", updateProductVariants);

export default router;