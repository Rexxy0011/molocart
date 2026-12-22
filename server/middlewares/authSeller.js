import jwt from "jsonwebtoken";
import Seller from "../models/Seller.js";

export const DEMO_ADMIN_EMAIL = "demo-admin@molocart.app";

const authSeller = async (req, res, next) => {
  // Seller token travels in a dedicated header so it doesn't collide with
  // the user's Authorization header on endpoints that may receive both.
  const sellerToken = req.headers["x-seller-token"];

  if (!sellerToken) {
    return res.status(401).json({ success: false, message: "Not Authorized" });
  }
  try {
    const tokenDecode = jwt.verify(sellerToken, process.env.JWT_SECRET);

    // Sandboxed Demo Admin token verification
    if (tokenDecode.isDemo === true) {
      if (process.env.ENABLE_DEMO_ADMIN !== "true") {
        return res
          .status(403)
          .json({ success: false, message: "Demo Admin mode is disabled" });
      }

      if (tokenDecode.email !== DEMO_ADMIN_EMAIL || !tokenDecode.sellerId) {
        return res
          .status(401)
          .json({ success: false, message: "Not Authorized" });
      }

      const demoSeller = await Seller.findOne({
        _id: tokenDecode.sellerId,
        email: DEMO_ADMIN_EMAIL,
        isDemo: true,
      }).lean();

      if (!demoSeller) {
        return res
          .status(401)
          .json({ success: false, message: "Not Authorized" });
      }

      req.seller = {
        id: demoSeller._id.toString(),
        email: demoSeller.email,
        name: demoSeller.name,
        role: demoSeller.role,
        isDemo: true,
      };
      return next();
    }

    // Standard super-admin verification
    if (
      !process.env.SELLER_EMAIL ||
      tokenDecode.email !== process.env.SELLER_EMAIL
    ) {
      return res
        .status(401)
        .json({ success: false, message: "Not Authorized" });
    }

    req.seller = {
      email: tokenDecode.email,
      name: "Admin",
      role: "admin",
      isDemo: false,
    };
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: error.message });
  }
};

export default authSeller;
