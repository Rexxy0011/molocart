import path from "path";
import { fileURLToPath } from "url";
import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";
import connectDB from "./configs/db.js";
import connectCloudinary from "./configs/cloudinary.js";
import Product from "./models/Product.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsDir = path.resolve(__dirname, "../client/src/assets");

const seedCatalog = [
  // Vegetables (5)
  {
    name: "Potato 500g",
    category: "Vegetables",
    price: 1500,
    offerPrice: 1200,
    files: ["potato_image_1.png", "potato_image_2.png", "potato_image_3.png", "potato_image_4.png"],
    description: ["Fresh and organic", "Rich in carbohydrates", "Ideal for curries and fries"],
  },
  {
    name: "Tomato 1 kg",
    category: "Vegetables",
    price: 2000,
    offerPrice: 1750,
    files: ["tomato_image.png"],
    description: ["Juicy and ripe", "Rich in Vitamin C", "Perfect for salads and sauces", "Farm fresh quality"],
  },
  {
    name: "Carrot 500g",
    category: "Vegetables",
    price: 1400,
    offerPrice: 1200,
    files: ["carrot_image.png"],
    description: ["Sweet and crunchy", "Good for eyesight", "Ideal for juices and salads"],
  },
  {
    name: "Spinach 500g",
    category: "Vegetables",
    price: 1000,
    offerPrice: 850,
    files: ["spinach_image_1.png"],
    description: ["Rich in iron", "High in vitamins", "Perfect for soups and salads"],
  },
  {
    name: "Onion 500g",
    category: "Vegetables",
    price: 1200,
    offerPrice: 950,
    files: ["onion_image_1.png"],
    description: ["Fresh and pungent", "Perfect for cooking", "A kitchen staple"],
  },

  // Fruits (5)
  {
    name: "Apple 1 kg",
    category: "Fruits",
    price: 3500,
    offerPrice: 3100,
    files: ["apple_image.png"],
    description: ["Crisp and juicy", "Rich in fiber", "Boosts immunity", "Organic and farm fresh"],
  },
  {
    name: "Orange 1 kg",
    category: "Fruits",
    price: 2200,
    offerPrice: 1900,
    files: ["orange_image.png"],
    description: ["Juicy and sweet", "Rich in Vitamin C", "Perfect for juices and salads"],
  },
  {
    name: "Banana 1 kg",
    category: "Fruits",
    price: 1800,
    offerPrice: 1500,
    files: ["banana_image_1.png"],
    description: ["Sweet and ripe", "High in potassium", "Great for smoothies and snacking"],
  },
  {
    name: "Mango 1 kg",
    category: "Fruits",
    price: 2800,
    offerPrice: 2400,
    files: ["mango_image_1.png"],
    description: ["Sweet and flavorful", "Perfect for smoothies and desserts", "Rich in Vitamin A"],
  },
  {
    name: "Grapes 500g",
    category: "Fruits",
    price: 3200,
    offerPrice: 2850,
    files: ["grapes_image_1.png"],
    description: ["Fresh and juicy", "Rich in antioxidants", "Perfect for snacking and fruit salads"],
  },

  // Dairy (5)
  {
    name: "Amul Milk 1L",
    category: "Dairy",
    price: 2400,
    offerPrice: 2150,
    files: ["amul_milk_image.png"],
    description: ["Pure and fresh", "Rich in calcium", "Ideal for tea, coffee, and desserts"],
  },
  {
    name: "Paneer 200g",
    category: "Dairy",
    price: 2800,
    offerPrice: 2500,
    files: ["paneer_image.png"],
    description: ["Soft and fresh", "Rich in protein", "Ideal for curries and snacks"],
  },
  {
    name: "Eggs 12 pcs",
    category: "Dairy",
    price: 3000,
    offerPrice: 2700,
    files: ["eggs_image.png"],
    description: ["Farm fresh", "Rich in protein", "Ideal for breakfast and baking"],
  },
  {
    name: "Fresh Malai Paneer 200g",
    category: "Dairy",
    price: 3100,
    offerPrice: 2800,
    files: ["paneer_image_2.png"],
    description: ["Extra creamy and soft", "Rich in protein", "Great for grilling and curries"],
  },
  {
    name: "Cheese 200g",
    category: "Dairy",
    price: 3600,
    offerPrice: 3200,
    files: ["cheese_image.png"],
    description: ["Creamy and delicious", "Perfect for pizzas and sandwiches", "Rich in calcium"],
  },

  // Drinks (5)
  {
    name: "Coca-Cola 1.5L",
    category: "Drinks",
    price: 1200,
    offerPrice: 1000,
    files: ["coca_cola_image.png"],
    description: ["Refreshing and fizzy", "Perfect for parties and gatherings", "Best served chilled"],
  },
  {
    name: "Pepsi 1.5L",
    category: "Drinks",
    price: 1150,
    offerPrice: 950,
    files: ["pepsi_image.png"],
    description: ["Chilled and refreshing", "Perfect for celebrations", "Best served cold"],
  },
  {
    name: "Sprite 1.5L",
    category: "Drinks",
    price: 1150,
    offerPrice: 950,
    files: ["sprite_image_1.png"],
    description: ["Refreshing citrus taste", "Perfect for hot days", "Best served chilled"],
  },
  {
    name: "Fanta 1.5L",
    category: "Drinks",
    price: 1150,
    offerPrice: 950,
    files: ["fanta_image_1.png"],
    description: ["Sweet and fizzy", "Great for parties and gatherings", "Best served cold"],
  },
  {
    name: "7 Up 1.5L",
    category: "Drinks",
    price: 1150,
    offerPrice: 950,
    files: ["seven_up_image_1.png"],
    description: ["Refreshing lemon-lime flavor", "Crisp and clean", "Best served chilled"],
  },

  // Grains (5)
  {
    name: "Basmati Rice 5kg",
    category: "Grains",
    price: 12500,
    offerPrice: 11500,
    files: ["basmati_rice_image.png"],
    description: ["Long grain and aromatic", "Perfect for jollof, biryani, and fried rice", "Premium quality"],
  },
  {
    name: "Wheat Flour 5kg",
    category: "Grains",
    price: 6500,
    offerPrice: 5900,
    files: ["wheat_flour_image.png"],
    description: ["High-quality whole wheat", "Soft and fluffy", "Rich in nutrients"],
  },
  {
    name: "Organic Quinoa 500g",
    category: "Grains",
    price: 5500,
    offerPrice: 4900,
    files: ["quinoa_image.png"],
    description: ["High in protein and fiber", "Gluten-free", "Rich in vitamins and minerals"],
  },
  {
    name: "Brown Rice 1kg",
    category: "Grains",
    price: 3200,
    offerPrice: 2800,
    files: ["brown_rice_image.png"],
    description: ["Whole grain and nutritious", "Helps in weight management", "Good source of magnesium"],
  },
  {
    name: "Barley 1kg",
    category: "Grains",
    price: 3000,
    offerPrice: 2650,
    files: ["barley_image.png"],
    description: ["Rich in fiber", "Helps improve digestion", "Low in fat and cholesterol"],
  },

  // Bakery (5)
  {
    name: "Brown Bread 400g",
    category: "Bakery",
    price: 1600,
    offerPrice: 1400,
    files: ["brown_bread_image.png"],
    description: ["Soft and healthy", "Made from whole wheat", "Ideal for breakfast and sandwiches"],
  },
  {
    name: "Butter Croissant 100g",
    category: "Bakery",
    price: 1800,
    offerPrice: 1500,
    files: ["butter_croissant_image.png"],
    description: ["Flaky and buttery", "Freshly baked", "Perfect for breakfast or snacks"],
  },
  {
    name: "Chocolate Cake 500g",
    category: "Bakery",
    price: 7500,
    offerPrice: 6800,
    files: ["chocolate_cake_image.png"],
    description: ["Rich and moist", "Made with premium cocoa", "Ideal for celebrations and parties"],
  },
  {
    name: "Whole Wheat Bread 400g",
    category: "Bakery",
    price: 1700,
    offerPrice: 1500,
    files: ["whole_wheat_bread_image.png"],
    description: ["Healthy and nutritious", "Made with whole wheat flour", "Ideal for sandwiches and toast"],
  },
  {
    name: "Vanilla Muffins 6 pcs",
    category: "Bakery",
    price: 3200,
    offerPrice: 2800,
    files: ["vanilla_muffins_image.png"],
    description: ["Soft and fluffy", "Perfect for a quick snack", "Made with real vanilla"],
  },

  // Instant (5)
  {
    name: "Maggi Noodles 280g",
    category: "Instant",
    price: 1500,
    offerPrice: 1300,
    files: ["maggi_image.png"],
    description: ["Instant and easy to cook", "Delicious taste", "Popular among kids and adults"],
  },
  {
    name: "Top Ramen 270g",
    category: "Instant",
    price: 1400,
    offerPrice: 1200,
    files: ["top_ramen_image.png"],
    description: ["Quick and easy to prepare", "Spicy and flavorful", "Loved by students and families"],
  },
  {
    name: "Knorr Cup Soup 70g",
    category: "Instant",
    price: 1100,
    offerPrice: 950,
    files: ["knorr_soup_image.png"],
    description: ["Convenient for on-the-go", "Healthy and nutritious", "Rich savory flavor"],
  },
  {
    name: "Yippee Noodles 260g",
    category: "Instant",
    price: 1450,
    offerPrice: 1250,
    files: ["yippee_image.png"],
    description: ["Non-sticky noodles", "Tasty and filling", "Convenient for busy schedules"],
  },
  {
    name: "Oats Noodles 72g",
    category: "Instant",
    price: 1200,
    offerPrice: 1000,
    files: ["maggi_oats_image.png"],
    description: ["Healthy alternative with oats", "Good for digestion", "Perfect for breakfast or snacks"],
  },
];

async function run() {
  await connectDB();
  await connectCloudinary();

  const existing = await Product.find({}, "name category");
  const existingKeys = new Set(
    existing.map((p) => `${p.category.toLowerCase()}::${p.name.toLowerCase()}`)
  );

  const toCreate = seedCatalog.filter(
    (item) => !existingKeys.has(`${item.category.toLowerCase()}::${item.name.toLowerCase()}`)
  );

  console.log(`Existing products: ${existing.length}. Seeding ${toCreate.length} new products...`);

  // Upload images & insert in batches of 5 for speed
  let created = 0;
  for (let i = 0; i < toCreate.length; i += 5) {
    const batch = toCreate.slice(i, i + 5);
    await Promise.all(
      batch.map(async (item) => {
        const imageUrls = await Promise.all(
          item.files.map(async (file) => {
            const fullPath = path.join(assetsDir, file);
            const res = await cloudinary.uploader.upload(fullPath, {
              resource_type: "image",
              folder: "molocart/products",
            });
            return res.secure_url;
          })
        );

        await Product.create({
          name: item.name,
          category: item.category,
          price: item.price,
          offerPrice: item.offerPrice,
          description: item.description,
          image: imageUrls,
          inStock: true,
        });
        created += 1;
        console.log(`[${created}/${toCreate.length}] Added ${item.name} (${item.category})`);
      })
    );
  }

  const counts = await Product.aggregate([
    { $group: { _id: "$category", count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
  console.log("\nCategory totals in MongoDB:");
  for (const c of counts) {
    console.log(`  ${c._id}: ${c.count}`);
  }
  process.exit(0);
}

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
