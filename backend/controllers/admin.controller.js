import mongoose from "mongoose";
import User from "../models/userModel.js";
import Store from "../models/storeModel.js";
import Product from "../models/productModel.js";
import Order from "../models/orderModel.js";

const getPagination = (req) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getAdminOverview = async (_req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      totalMerchants,
      totalCustomers,
      totalStores,
      activeStores,
      suspendedStores,
      totalProducts,
      totalOrders,
      pendingOrders,
      paidOrders,
      revenueResult,
      recentOrders,
      recentStores,
    ] = await Promise.all([
      User.countDocuments({ platformRole: "user" }),
      User.countDocuments({
        platformRole: "user",
        isActive: true,
      }),
      User.countDocuments({
        platformRole: "user",
        accountType: "merchant",
      }),
      User.countDocuments({
        platformRole: "user",
        accountType: "customer",
      }),
      Store.countDocuments(),
      Store.countDocuments({ status: "active" }),
      Store.countDocuments({ status: "suspended" }),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: "pending" }),
      Order.countDocuments({ paymentStatus: "paid" }),
      Order.aggregate([
        { $match: { paymentStatus: "paid" } },
        {
          $group: {
            _id: null,
            total: { $sum: "$total" },
          },
        },
      ]),
      Order.find()
        .populate("store", "name slug")
        .sort({ createdAt: -1 })
        .limit(8)
        .select(
          "orderNumber customer.name total currency paymentStatus orderStatus createdAt store"
        )
        .lean(),
      Store.find()
        .populate("owner", "firstName lastName email")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        totalMerchants,
        totalCustomers,
        totalStores,
        activeStores,
        suspendedStores,
        totalProducts,
        totalOrders,
        pendingOrders,
        paidOrders,
        totalRevenue: revenueResult[0]?.total || 0,
      },
      recentOrders,
      recentStores,
    });
  } catch (error) {
    console.error("Admin overview error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load platform overview",
    });
  }
};

export const getAdminUsers = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req);
    const search = String(req.query.search || "").trim().slice(0, 100);
    const accountType = String(req.query.accountType || "").trim();
    const status = String(req.query.status || "").trim();

    const filter = {
      platformRole: "user",
    };

    if (accountType) {
      if (!["merchant", "customer"].includes(accountType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid account type",
        });
      }

      filter.accountType = accountType;
    }

    if (status === "active") filter.isActive = true;
    if (status === "inactive") filter.isActive = false;

    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");

      filter.$or = [
        { firstName: regex },
        { lastName: regex },
        { email: regex },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select(
          "firstName lastName email accountType isActive isEmailVerified createdAt"
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Admin users error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve platform users",
    });
  }
};

export const updateAdminUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (String(req.user._id) === userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own administrator account",
      });
    }

    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false",
      });
    }

    const user = await User.findOneAndUpdate(
      {
        _id: userId,
        platformRole: "user",
      },
      { $set: { isActive } },
      { new: true, runValidators: true }
    ).select(
      "firstName lastName email accountType isActive createdAt"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Account reactivated successfully"
        : "Account deactivated successfully",
      user,
    });
  } catch (error) {
    console.error("Admin update user status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update user status",
    });
  }
};

export const getAdminStores = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req);
    const search = String(req.query.search || "").trim().slice(0, 100);
    const status = String(req.query.status || "").trim();

    const filter = {};

    if (status) {
      if (!["setup", "active", "suspended"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid store status",
        });
      }

      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { name: new RegExp(escapeRegex(search), "i") },
        { slug: new RegExp(escapeRegex(search), "i") },
      ];
    }

    const [stores, total] = await Promise.all([
      Store.find(filter)
        .populate("owner", "firstName lastName email isActive")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Store.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      stores,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Admin stores error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve stores",
    });
  }
};

export const updateAdminStoreStatus = async (req, res) => {
  try {
    const { storeId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(storeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid store ID",
      });
    }

    const { status } = req.body;

    if (!["setup", "active", "suspended"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid store status",
      });
    }

    const store = await Store.findByIdAndUpdate(
      storeId,
      { $set: { status } },
      { new: true, runValidators: true }
    ).populate("owner", "firstName lastName email");

    if (!store) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Store status changed to ${status}`,
      store,
    });
  } catch (error) {
    console.error("Admin update store status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update store status",
    });
  }
};

export const getAdminOrders = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req);
    const search = String(req.query.search || "").trim().slice(0, 100);
    const status = String(req.query.status || "").trim();
    const paymentStatus = String(req.query.paymentStatus || "").trim();

    const filter = {};

    if (status) filter.orderStatus = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;

    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");

      const matchingStores = await Store.find({
        name: regex,
      }).select("_id");

      filter.$or = [
        { orderNumber: regex },
        { "customer.name": regex },
        { "customer.email": regex },
        { store: { $in: matchingStores.map((store) => store._id) } },
      ];
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate("store", "name slug")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Admin orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve platform orders",
    });
  }
};