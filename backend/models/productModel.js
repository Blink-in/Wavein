import mongoose from "mongoose";
const productVariantSchema = new mongoose.Schema(
  {
    colour: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    colourCode: {
      type: String,
      default: "#76528B",
      match: /^#[0-9A-Fa-f]{6}$/,
    },
    sku: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
    },
    stockQuantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (images) => images.length <= 10,
        message: "A variant cannot have more than 10 images",
      },
    },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    store: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minlength: 2,
      maxlength: 150,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    compareAtPrice: {
      type: Number,
      min: 0,
      default: null,
    },
    images: {
      type: [String],
      default: [],
    },
    variants: {
      type: [productVariantSchema],
      default: [],
    },
    sku: {
      type: String,
      trim: true,
      uppercase: true,
      default: null,
    },
    stockQuantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

productSchema.index({ store: 1, slug: 1 }, { unique: true });

productSchema.index(
  { store: 1, sku: 1 },
  {
    unique: true,
    partialFilterExpression: { sku: { $type: "string" } },
  }
);

productSchema.index({ store: 1, category: 1 });
productSchema.index({ store: 1, status: 1 });
productSchema.index({ store: 1, name: 1 });

const Product = mongoose.model("Product", productSchema);

export default Product;