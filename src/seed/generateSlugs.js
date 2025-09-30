import mongoose from "mongoose";
import slugify from "slugify";
import Product from "../models/productModel.js";
import dotenv from "dotenv";
dotenv.config();

async function generateSlugs() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to DB");

  const products = await Product.find({ slug: { $exists: false } }); // agar already hai to nah kar

  for (const product of products) {
    let baseSlug = slugify(product.title, { lower: true, strict: true });
    let slug = baseSlug;
    let counter = 1;

    while (await Product.findOne({ slug })) {
      slug = `${baseSlug}-${counter++}`;
    }

    product.slug = slug;
    await product.save();
    console.log(`Updated: ${product.title} → ${slug}`);
  }

  console.log("✅ Slug migration done");
  mongoose.disconnect();
}

generateSlugs().catch(err => console.error(err));
