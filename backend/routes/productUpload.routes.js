import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { uploadProductImages } from "../middleware/productUpload.middleware.js";
import {
  uploadProductImages as uploadImagesController,
} from "../controllers/productUpload.controller.js";

const router = express.Router();

router.post(
  "/uploads",
  protect,
  uploadProductImages,
  uploadImagesController
);

export default router;