import crypto from "crypto";
import bcrypt from "bcryptjs";
import "dotenv/config";
import connectDB from "./configs/db.js";
import Seller from "./models/Seller.js";
import User from "./models/User.js";
import Product from "./models/Product.js";
import Address from "./models/Address.js";
import Order from "./models/Order.js";
import { DEMO_ADMIN_EMAIL } from "./middlewares/authSeller.js";

const DEMO_CUSTOMER_EMAIL = "demo-customer@molocart.app";

const FALLBACK_PRODUCTS = [
  {
    name: "Fresh Tomatoes 1kg",
    category: "Vegetables",
    price: 2500,
    offerPrice: 2100,
    image: ["https://placehold.co/400x400/FEF6DA/166534?text=Fresh+Tomatoes"],
    description: ["Juicy and ripe", "Rich in Vitamin C", "Farm fresh quality"],
    inStock: true,
  },
  {
    name: "Sweet Bananas 1kg",
    category: "Fruits",
    price: 1800,
    offerPrice: 1500,
    image: ["https://placehold.co/400x400/FEE0E0/991B1B?text=Sweet+Bananas"],
    description: ["Sweet and ripe", "High in potassium", "Great for smoothies"],
    inStock: true,
  },
  {
    name: "Basmati Rice 5kg",
    category: "Grains",
    price: 12500,
    offerPrice: 11500,
    image: ["https://placehold.co/400x400/F1E3F9/581C87?text=Basmati+Rice"],
    description: ["Long grain and aromatic", "Premium quality"],
    inStock: true,
  },
  {
    name: "Whole Wheat Bread 400g",
    category: "Bakery",
    price: 1700,
    offerPrice: 1500,
    image: ["https://placehold.co/400x400/E0F6FE/075985?text=Whole+Wheat+Bread"],
    description: ["Freshly baked", "Made with whole wheat flour"],
    inStock: true,
  },
];

/**
 * Non-destructive demo data seeder for the Admin/Seller dashboard.
 * - Ensures the sandboxed demo-admin@molocart.app account exists.
 * - Only seeds sample products if the Product collection is empty.
 * - Only seeds sample non-sensitive orders if no visible orders exist.
 * Never overwrites or deletes existing real records.
 */
async function seedDemoData() {
  await connectDB();

  // 1. Ensure sandboxed Demo Admin record exists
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
  console.log(`Demo Admin account ready: ${demoSeller.email} (isDemo=${demoSeller.isDemo})`);

  // 2. Seed products ONLY if Product collection is completely empty
  const existingProductCount = await Product.countDocuments();
  if (existingProductCount === 0) {
    await Product.insertMany(FALLBACK_PRODUCTS);
    console.log(`Seeded ${FALLBACK_PRODUCTS.length} starter demo products.`);
  } else {
    console.log(`Found ${existingProductCount} existing products — skipping product seed.`);
  }

  // 3. Seed sample non-sensitive orders ONLY if no visible orders exist
  const visibleOrderCount = await Order.countDocuments({
    $or: [{ paymentType: "COD" }, { isPaid: true }],
  });

  if (visibleOrderCount === 0) {
    const sampleProducts = await Product.find({ inStock: true }).limit(4).lean();
    if (sampleProducts.length > 0) {
      let demoCustomer = await User.findOne({ email: DEMO_CUSTOMER_EMAIL });
      if (!demoCustomer) {
        const randomPassword = await bcrypt.hash(
          crypto.randomBytes(24).toString("hex"),
          10
        );
        demoCustomer = await User.create({
          name: "Ada Obi (Demo Customer)",
          email: DEMO_CUSTOMER_EMAIL,
          password: randomPassword,
          cartItems: {},
        });
      }

      let demoAddress = await Address.findOne({
        userId: demoCustomer._id.toString(),
      });
      if (!demoAddress) {
        demoAddress = await Address.create({
          userId: demoCustomer._id.toString(),
          firstName: "Ada",
          lastName: "Obi",
          email: DEMO_CUSTOMER_EMAIL,
          street: "14 Admiralty Way, Lekki Phase 1",
          city: "Lagos",
          state: "Lagos",
          zipcode: "106104",
          country: "Nigeria",
          phone: "+234 800 000 0101",
        });
      }

      const pick = (idx) => sampleProducts[idx % sampleProducts.length];
      const buildOrder = (entries, paymentType, isPaid, status) => {
        const items = entries.map(([product, quantity]) => ({
          product: product._id,
          quantity,
        }));
        const subtotal = entries.reduce(
          (sum, [product, qty]) => sum + product.offerPrice * qty,
          0
        );
        const amount = subtotal + Math.floor(subtotal * 0.02);
        return {
          userId: demoCustomer._id,
          items,
          amount,
          address: demoAddress._id,
          paymentType,
          isPaid,
          status,
        };
      };

      const demoOrders = [
        buildOrder([[pick(0), 2], [pick(1), 1]], "online", true, "Order Placed"),
        buildOrder([[pick(2), 1], [pick(3), 2]], "COD", false, "Order Placed"),
        buildOrder([[pick(1), 3]], "online", true, "Delivered"),
      ];

      await Order.insertMany(demoOrders);
      console.log(`Seeded ${demoOrders.length} non-sensitive demo orders.`);
    }
  } else {
    console.log(`Found ${visibleOrderCount} existing visible order(s) — skipping demo order seed.`);
  }

  process.exit(0);
}

seedDemoData().catch((err) => {
  console.error("Demo seed failed:", err);
  process.exit(1);
});
