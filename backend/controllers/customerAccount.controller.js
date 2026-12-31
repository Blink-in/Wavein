import mongoose from "mongoose";
import User from "../models/userModel.js";
import Order from "../models/orderModel.js";
import { generateToken } from "../utils/generateToken.js";
import { setAuthCookie } from "../utils/authCookie.js";

const validEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const pagination = (req) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    30,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const profileResponse = (user) => ({
  id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone || "",
  accountType: user.accountType,
  addresses: user.addresses || [],
  createdAt: user.createdAt,
});

const validateAddress = (address) => {
  const required = [
    "fullName",
    "phone",
    "addressLine1",
    "city",
    "state",
    "country",
  ];

  if (!address || typeof address !== "object") {
    return "A valid address is required";
  }

  for (const field of required) {
    if (
      typeof address[field] !== "string" ||
      !address[field].trim()
    ) {
      return `${field} is required`;
    }
  }

  return null;
};

export const registerCustomer = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Complete all required registration fields",
      });
    }

    if (
      firstName.trim().length < 2 ||
      lastName.trim().length < 2
    ) {
      return res.status(400).json({
        success: false,
        message: "Names must contain at least two characters",
      });
    }

    if (!validEmail(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address",
      });
    }

    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Password must contain between 8 and 128 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      password,
      accountType: "customer",
      platformRole: "user",
    });

    setAuthCookie(res, generateToken(user._id));

    return res.status(201).json({
      success: true,
      message: "Customer account created successfully",
      user: profileResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomerProfile = async (req, res) => {
  return res.status(200).json({
    success: true,
    profile: profileResponse(req.user),
  });
};

export const updateCustomerProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone } = req.body;

    if (
      firstName !== undefined &&
      (typeof firstName !== "string" || firstName.trim().length < 2)
    ) {
      return res.status(400).json({
        success: false,
        message: "First name must contain at least two characters",
      });
    }

    if (
      lastName !== undefined &&
      (typeof lastName !== "string" || lastName.trim().length < 2)
    ) {
      return res.status(400).json({
        success: false,
        message: "Last name must contain at least two characters",
      });
    }

    if (
      phone !== undefined &&
      (typeof phone !== "string" || phone.length > 30)
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid phone number",
      });
    }

    const user = await User.findById(req.user._id);

    if (firstName !== undefined) user.firstName = firstName.trim();
    if (lastName !== undefined) user.lastName = lastName.trim();
    if (phone !== undefined) user.phone = phone.trim();

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      profile: profileResponse(user),
    });
  } catch (error) {
    console.error("Update customer profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update your profile",
    });
  }
};

export const addCustomerAddress = async (req, res) => {
  try {
    const validationError = validateAddress(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const user = await User.findById(req.user._id);

    if (user.addresses.length >= 20) {
      return res.status(400).json({
        success: false,
        message: "You can save a maximum of 20 addresses",
      });
    }

    const address = {
      label: String(req.body.label || "Home").trim().slice(0, 40),
      fullName: req.body.fullName.trim(),
      phone: req.body.phone.trim(),
      addressLine1: req.body.addressLine1.trim(),
      addressLine2: String(req.body.addressLine2 || "").trim(),
      city: req.body.city.trim(),
      state: req.body.state.trim(),
      country: req.body.country.trim(),
      postalCode: String(req.body.postalCode || "").trim(),
      isDefault: Boolean(req.body.isDefault) || user.addresses.length === 0,
    };

    if (address.isDefault) {
      user.addresses.forEach((item) => {
        item.isDefault = false;
      });
    }

    user.addresses.push(address);
    await user.save();

    return res.status(201).json({
      success: true,
      message: "Address saved successfully",
      profile: profileResponse(user),
    });
  } catch (error) {
    console.error("Add customer address error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save address",
    });
  }
};

export const updateCustomerAddress = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.addressId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    const validationError = validateAddress(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const user = await User.findById(req.user._id);
    const address = user.addresses.id(req.params.addressId);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    if (req.body.isDefault) {
      user.addresses.forEach((item) => {
        item.isDefault = false;
      });
    }

    Object.assign(address, {
      label: String(req.body.label || "Home").trim().slice(0, 40),
      fullName: req.body.fullName.trim(),
      phone: req.body.phone.trim(),
      addressLine1: req.body.addressLine1.trim(),
      addressLine2: String(req.body.addressLine2 || "").trim(),
      city: req.body.city.trim(),
      state: req.body.state.trim(),
      country: req.body.country.trim(),
      postalCode: String(req.body.postalCode || "").trim(),
      isDefault: Boolean(req.body.isDefault),
    });

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Address updated successfully",
      profile: profileResponse(user),
    });
  } catch (error) {
    console.error("Update customer address error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update address",
    });
  }
};

export const deleteCustomerAddress = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.addressId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    const user = await User.findById(req.user._id);
    const address = user.addresses.id(req.params.addressId);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    const wasDefault = address.isDefault;
    address.deleteOne();

    if (wasDefault && user.addresses.length > 0) {
      user.addresses[0].isDefault = true;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully",
      profile: profileResponse(user),
    });
  } catch (error) {
    console.error("Delete customer address error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete address",
    });
  }
};

export const getCustomerOrders = async (req, res) => {
  try {
    const { page, limit, skip } = pagination(req);

    const filter = {
      "customer.user": req.user._id,
    };

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate("store", "name slug logo")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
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
    console.error("Get customer orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your orders",
    });
  }
};

export const getCustomerOrder = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findOne({
      _id: req.params.orderId,
      "customer.user": req.user._id,
    }).populate("store", "name slug logo");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Get customer order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve order details",
    });
  }
};