import express from "express";
import { upload } from "../configs/multer.js";
import authSeller from "../middlewares/authSeller.js";
import blockDemoMutations from "../middlewares/blockDemoMutations.js";
import {
  addProduct,
  changeStock,
  productById,
  productList,
} from "../controllers/productController.js";

const productRouter = express.Router();

productRouter.post(
  "/add",
  authSeller,
  blockDemoMutations,
  upload.array("images"),
  addProduct
);

productRouter.get("/list", productList);

productRouter.get("/id/:id", productById);

// ✅ matches frontend axios.post("/api/product/stock")
productRouter.post("/stock", authSeller, blockDemoMutations, changeStock);

export default productRouter;
