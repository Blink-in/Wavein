import fs from "fs";
import path from "path";
import { productUploadDirectory } from "../middleware/productUpload.middleware.js";

export const uploadProductImages = async (req, res) => {
  try {
    if (!req.files?.length) {
      return res.status(400).json({
        success: false,
        message: "Select at least one image",
      });
    }

    const baseUrl = `${req.protocol}://${req.get("host")}`;

    const images = req.files.map(
      (file) =>
        `${baseUrl}/uploads/products/${file.filename}`
    );

    return res.status(201).json({
      success: true,
      message: "Product images uploaded successfully",
      images,
    });
  } catch (error) {
    for (const file of req.files || []) {
      const filePath = path.join(
        productUploadDirectory,
        file.filename
      );

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    console.error("Product image upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Image upload failed",
    });
  }
};