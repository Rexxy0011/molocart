import jwt from "jsonwebtoken";
import Seller from "../models/Seller.js";
import { DEMO_ADMIN_EMAIL } from "../middlewares/authSeller.js";

// Login Seller : /api/seller/login
export const sellerLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      process.env.SELLER_EMAIL &&
      process.env.SELLER_PASSWORD &&
      password === process.env.SELLER_PASSWORD &&
      email === process.env.SELLER_EMAIL
    ) {
      const token = jwt.sign(
        { email, role: "admin", tokenType: "seller", isDemo: false },
        process.env.JWT_SECRET,
        {
          expiresIn: "7d",
        }
      );

      return res.json({
        success: true,
        token,
        isDemo: false,
        message: "Logged In",
      });
    } else {
      return res.json({ success: false, message: "invalid Credentials" });
    }
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

// Demo Seller Login (Read-Only) : /api/seller/demo-login
export const demoSellerLogin = async (_req, res) => {
  try {
    if (process.env.ENABLE_DEMO_ADMIN !== "true") {
      return res.status(403).json({
        success: false,
        message: "Demo Admin mode is disabled",
      });
    }

    const demoSeller = await Seller.findOneAndUpdate(
      { email: DEMO_ADMIN_EMAIL },
      {
        $setOnInsert: {
          name: "Demo Admin",
          email: DEMO_ADMIN_EMAIL,
          role: "seller",
          isDemo: true,
        },
      },
      { upsert: true, new: true }
    );

    // Ensure the sandboxed account always remains strictly flagged as demo
    if (!demoSeller.isDemo) {
      demoSeller.isDemo = true;
      await demoSeller.save();
    }

    const token = jwt.sign(
      {
        sellerId: demoSeller._id.toString(),
        email: demoSeller.email,
        role: demoSeller.role,
        tokenType: "seller",
        isDemo: true,
      },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    return res.json({
      success: true,
      token,
      isDemo: true,
      seller: {
        name: demoSeller.name,
        email: demoSeller.email,
        isDemo: true,
      },
      message: "Logged in as Demo Admin (Read-Only)",
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// seller isAuth : /api/seller/is-auth
export const isSellerAuth = async (req, res) => {
  try {
    const isDemo = Boolean(req.seller?.isDemo);
    return res.json({
      success: true,
      isDemo,
      seller: {
        name: req.seller?.name || "Admin",
        email: req.seller?.email || "",
        isDemo,
      },
    });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

// seller logout : /api/seller/logout
export const sellerLogout = async (_req, res) => {
  return res.json({ success: true, message: "Logged Out" });
};
