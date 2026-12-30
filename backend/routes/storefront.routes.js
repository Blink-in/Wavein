import express from "express";

import {
  getPublicStore,
  getPublicProducts,
  getPublicProduct,
  getPublicCategories,
  getPublicDeliveryZones,
} from "../controllers/storefront.controller.js";

const router = express.Router();

router.get("/:slug/products/:productSlug", getPublicProduct);
router.get("/:slug/products", getPublicProducts);
router.get("/:slug/categories", getPublicCategories);
router.get("/:slug/delivery-zones", getPublicDeliveryZones);
router.get("/:slug", getPublicStore);

export default router;