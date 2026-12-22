import express from "express";
import authUser from "../middlewares/authUser.js";
import blockDemoMutations from "../middlewares/blockDemoMutations.js";
import {
  getAllOrders,
  getUserOrders,
  placeOrderCOD,
  placeOrderKorapay,
  verifyKorapayPayment,
} from "../controllers/orderController.js";
import authSeller from "../middlewares/authSeller.js";

const orderRouter = express.Router();

orderRouter.post("/cod", authUser, blockDemoMutations, placeOrderCOD);
orderRouter.get("/user", authUser, getUserOrders);
orderRouter.get("/seller", authSeller, blockDemoMutations, getAllOrders);

orderRouter.post("/korapay", authUser, blockDemoMutations, placeOrderKorapay);
orderRouter.post(
  "/verify-korapay",
  authUser,
  blockDemoMutations,
  verifyKorapayPayment
);

export default orderRouter;
