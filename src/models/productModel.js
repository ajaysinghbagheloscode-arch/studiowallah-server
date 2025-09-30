import mongoose from "mongoose";
import slugify from "slugify";

const productSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  images: {
    type: [String],
    validate: {
      validator: function(v) {
        return v.length <= 10;
      },
      message: 'Product cannot have more than 10 images'
    }
  },
  reviews: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Review'
  }],
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true,
  },
  stock: {
    type: Number,
    required: true,
    min: 1,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  faqs: [
    {
      question: { type: String, trim: true },
      answer: { type: String, trim: true },
    },
  ],
  pdf: {
    type: String,
  },
  slug: {
    type: String,
    unique: true,
  },
},
  { timestamps: true }
);

productSchema.pre("save", function (next) {
  if (this.isModified("title")) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
  next();
});

productSchema.index({ category: 1, stock: 1 });
productSchema.index({ title: 'text', description: 'text' });
export default mongoose.model("Product", productSchema);