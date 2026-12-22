import jwt from "jsonwebtoken";

const READ_ONLY_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

// Session / auth endpoints that must remain reachable even when a demo token is present
const ALLOWED_PATHS = new Set([
  "/api/seller/login",
  "/api/seller/demo-login",
  "/api/seller/logout",
  "/api/seller/is-auth",
  "/api/user/logout",
  "/api/user/is-auth",
]);

const isDemoTokenPayload = (token) => {
  if (!token || !process.env.JWT_SECRET) return false;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded?.isDemo === true;
  } catch {
    return false;
  }
};

/**
 * Strict API-layer read-only guard for Demo Admin sessions.
 * Allows GET/HEAD/OPTIONS and logout/session checks; blocks all mutating
 * requests (POST/PUT/PATCH/DELETE) with HTTP 403 DEMO_READ_ONLY.
 */
const blockDemoMutations = (req, res, next) => {
  if (READ_ONLY_METHODS.has(req.method.toUpperCase())) {
    return next();
  }

  const requestPath = (req.originalUrl || req.url || "").split("?")[0];
  if (ALLOWED_PATHS.has(requestPath)) {
    return next();
  }

  let isDemo =
    req.seller?.isDemo === true || req.user?.isDemo === true;

  if (!isDemo) {
    const sellerToken = req.headers["x-seller-token"];
    const authHeader = req.headers.authorization || "";
    const bearerToken = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;

    if (isDemoTokenPayload(sellerToken) || isDemoTokenPayload(bearerToken)) {
      isDemo = true;
    }
  }

  if (isDemo) {
    return res.status(403).json({
      success: false,
      code: "DEMO_READ_ONLY",
      message: "Demo Admin mode is read-only. Changes are disabled.",
    });
  }

  return next();
};

export default blockDemoMutations;
