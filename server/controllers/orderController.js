import crypto from "crypto";
import Product from "../models/Product.js";
import Order from "../models/Order.js";

import User from "../models/User.js";
import axios from "axios";

// Helper: validate items, check stock, and compute total in a single DB query
const calculateOrderAmount = async (items) => {
  const productIds = items.map((item) => item.product);
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  let amount = 0;
  for (const item of items) {
    const qty = Number(item.quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return { error: "Invalid item quantity" };
    }
    const product = productMap.get(String(item.product));
    if (!product) {
      return { error: `Product ${item.product} not found` };
    }
    if (!product.inStock) {
      return { error: `${product.name} is out of stock` };
    }
    amount += product.offerPrice * qty;
  }

  amount += Math.floor(amount * 0.02);
  return { amount };
};

// ✅ Place Order (Cash on Delivery)
export const placeOrderCOD = async (req, res) => {
  try {
    const userId = req.userId;
    const { items, address } = req.body;

    if (!address || !items || items.length === 0) {
      return res.json({ success: false, message: "Invalid data" });
    }

    const { amount, error } = await calculateOrderAmount(items);
    if (error) {
      return res.json({ success: false, message: error });
    }

    await Order.create({
      userId,
      items,
      amount,
      address,
      paymentType: "COD",
      status: "Order Placed",
      isPaid: false,
    });

    await User.findByIdAndUpdate(userId, { cartItems: {} });

    return res.json({ success: true, message: "Order Placed Successfully" });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

// ✅ Get Orders for Logged-In User
export const getUserOrders = async (req, res) => {
  try {
    const userId = req.userId;

    const orders = await Order.find({
      userId,
      $or: [{ paymentType: "COD" }, { isPaid: true }],
    })
      .populate("items.product address")
      .sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ✅ Get All Orders (Admin/Seller)
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      $or: [{ paymentType: "COD" }, { isPaid: true }],
    })
      .populate("items.product address")
      .sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Place Order (Korapay) : /api/order/korapay
export const placeOrderKorapay = async (req, res) => {
  try {
    const userId = req.userId;
    const { items, address } = req.body;

    if (!address || !items || items.length === 0) {
      return res.json({ success: false, message: "Invalid data" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }

    const { amount, error } = await calculateOrderAmount(items);
    if (error) {
      return res.json({ success: false, message: error });
    }

    const order = await Order.create({
      userId,
      items,
      amount,
      address,
      paymentType: "online",
      isPaid: false,
    });

    const reference = `molocart_${crypto.randomUUID()}`;
    const redirectUrl = `${process.env.FRONTEND_URL}/payment-success`;

    const payload = {
      amount: Math.round(amount),
      currency: "NGN",
      reference,
      redirect_url: redirectUrl,
      customer: {
        email: user.email,
        name: user.name,
      },
      metadata: {
        orderId: order._id.toString(),
        userId: String(userId),
      },
    };

    console.log("Korapay payload:", JSON.stringify(payload, null, 2));

    const koraRes = await axios.post(
      "https://api.korapay.com/merchant/api/v1/charges/initialize",
      payload,
      {
        headers: {
          Authorization: `Bearer ${process.env.KORAPAY_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    return res.json({
      success: true,
      checkout_url: koraRes.data.data.checkout_url,
    });
  } catch (error) {
    console.error("Korapay init failed:", error.response?.data || error.message);
    return res.json({
      success: false,
      message: error.response?.data?.message || error.message,
    });
  }
};

// Verify Korapay Payment : /api/order/verify-korapay
export const verifyKorapayPayment = async (req, res) => {
  try {
    const { reference } = req.body;
    const authUserId = req.userId;

    if (!reference) {
      return res.json({ success: false, message: "Missing reference" });
    }

    const verifyRes = await axios.get(
      `https://api.korapay.com/merchant/api/v1/charges/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.KORAPAY_SECRET_KEY}`,
        },
      }
    );

    const data = verifyRes.data.data;

    if (data.status !== "success") {
      return res.json({
        success: false,
        message: `Payment ${data.status}`,
      });
    }

    const { orderId, userId } = data.metadata || {};

    if (String(userId) !== String(authUserId)) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    if (String(order.userId) !== String(authUserId)) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    if (order.isPaid) {
      return res.json({ success: true, message: "Payment already verified" });
    }

    if (Number(data.amount) < Math.round(order.amount)) {
      return res.json({ success: false, message: "Payment amount mismatch" });
    }

    order.isPaid = true;
    await order.save();

    await User.findByIdAndUpdate(authUserId, { cartItems: {} });

    return res.json({
      success: true,
      message: "Payment verified successfully",
    });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};
