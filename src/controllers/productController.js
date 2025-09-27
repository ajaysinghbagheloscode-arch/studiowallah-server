import Product from "../models/productModel.js";
import mongoose from "mongoose";
import uploadOnCloudinary from "../utils/media/uploadImage.js";
import Category from '../models/categoryModel.js'

const createProduct = async (req, res) => {
  try {
    const { title, description, stock, categoryId, price, faqs } = req.body;

    if (!title || !description || !categoryId || price === undefined) {
      return res.status(400).json({
        message: "Title, description, stock, categoryId, and price are required",
      });
    }

    // Parse FAQs (comes as JSON string from frontend)
    let parsedFaqs = [];
    if (faqs) {
      try {
        parsedFaqs = JSON.parse(faqs);
      } catch (err) {
        return res.status(400).json({ message: "Invalid FAQs format" });
      }
    }

    // Handle images
    const images = req.files?.images;
    let imageUrls = [];

    if (images && images.length > 0) {
      if (images.length > 10) {
        return res.status(400).json({ message: "Cannot upload more than 10 images" });
      }

      for (const file of images) {
        const result = await uploadOnCloudinary(file.path);
        if (!result) {
          return res.status(400).json({ message: "Image upload failed" });
        }
        imageUrls.push(result.secure_url);
      }
    }

    let pdfUrl = null;
    if (req.files?.pdf && req.files.pdf[0]) {
      const pdfFile = req.files.pdf[0];
      const pdfResult = await uploadOnCloudinary(pdfFile.path);
      if (!pdfResult) {
        return res.status(400).json({ message: "PDF upload failed" });
      }
      pdfUrl = pdfResult.secure_url;
    }

    // Create product
    const newProduct = new Product({
      title,
      description,
      images: imageUrls,
      category: categoryId,
      stock,
      price,
      faqs: parsedFaqs,
      pdf: pdfUrl,
    });

    // Add product to category
    await Category.findByIdAndUpdate(
      categoryId,
      { $push: { products: newProduct._id } },
      { new: true }
    );

    await newProduct.save();

    res.status(201).json({
      message: "Product created successfully",
      data: newProduct,
    });
  } catch (error) {
    res.status(500).json({ message: "Invalid product data", error: error.message });
  }
};


const getSearchProducts = async (req, res) => {
  try {
    const { query, page = 1, limit = 10 } = req.query;
    
    if (!query) {
      return res.status(400).json({ message: "Search query is required" });
    }

    const searchFilter = {
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } }
      ]
    };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [products, total] = await Promise.all([
      Product.find(searchFilter)
        .populate('category')
        .skip(skip)
        .limit(parseInt(limit)),
      Product.countDocuments(searchFilter)
    ]);

    res.status(200).json({
      message: "Products fetched successfully",
      data: products,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      totalItems: total
    });
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching products", error: error.message });
  }
};

const FilterProducts = async (req, res) => {
  try {
    const {
      categories,
      minStock,
      maxStock,
      page = 1,
      limit = 6
    } = req.body;

    const query = {};

    // Category filter
    if (categories && categories.length > 0) {
      query.category = { $in: categories };
    }

    // Stock filter
    if (minStock != null || maxStock != null) {
      query.stock = {};
      if (minStock != null) query.stock.$gte = minStock;
      if (maxStock != null) query.stock.$lte = maxStock;
    }

    const skip = (page - 1) * limit;

    console.log("FINAL QUERY:", query);

    const totalItems = await Product.countDocuments(query);

    const products = await Product.find(query)
      .populate('category')
      .skip(skip)
      .limit(limit)
      .lean();

    const totalPages = Math.ceil(totalItems / limit);

    res.json({
      data: products,
      currentPage: parseInt(page),
      totalPages,
      totalItems
    });
  } catch (error) {
    console.error('Filter Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

const getProducts = async (req, res) => {
  try {
    const usePagination = req.query.pagination === 'true';
    const { name, minStock, maxStock } = req.query;
    const filter = {};
    
    if (name) {
      filter.title = { $regex: name, $options: 'i' };
    }
    
    if (minStock || maxStock) {
      filter.stock = {};
      if (minStock) filter.stock.$gte = parseFloat(minStock);
      if (maxStock) filter.stock.$lte = parseFloat(maxStock);
    }
    
    if (usePagination) {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;

      const total = await Product.countDocuments(filter);

      const products = await Product.find(filter)
        .populate('category')
        .skip(skip)
        .limit(limit);

      return res.status(200).json({
        message: 'Paginated products fetched successfully',
        data: products,
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
      });
    } else {
      const products = await Product.find(filter).populate('category');
      return res.status(200).json({
        message: 'All products fetched successfully',
        data: products,
      });
    }
  } catch (error) {
    res.status(500).json({
      message: 'Server error while fetching products',
      error: error.message,
    });
  }
};

const getProductById = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID" });
  }

  try {
    const product = await Product.findById(req.params.id).populate('category');
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json({ message: "Product fetched successfully", data: product });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getProductBySlug = async (req, res) => {
  console.log("slug",req.params.slug);
  try {
    const product = await Product.findOne({ slug: req.params.slug }).populate("category");
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product fetched successfully", data: product });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

const updateProduct = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID" });
  }

  const { title, description, category, stock, price } = req.body;

  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    
    let images = product.images;
    if (req.files && req.files.length > 0) {
      if (req.files.length > 10) {
        return res.status(400).json({ message: "Cannot upload more than 10 images" });
      }
      
      images = [];
      for (const file of req.files) {
        const result = await uploadOnCloudinary(file.path);
        if (!result) {
          return res.status(400).json({ message: "Image upload failed" });
        }
        images.push(result.secure_url);
      }
    }
    
    if (title) product.title = title;
    if (description) product.description = description;
    if (category) product.category = category;
    if (stock !== undefined) product.stock = stock;
    // if (price !== undefined) product.price = price;
    product.images = images;

    const updatedProduct = await product.save();
    res.json({ message: "Product updated successfully", data: updatedProduct });
  } catch (error) {
    res.status(500).json({ message: "Failed to update product", error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID" });
  }

  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await Category.findByIdAndUpdate(
      product.category,
      { $pull: { products: product._id } }
    );

    await product.deleteOne();

    res.json({ message: "Product removed and reference deleted from category" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const addProductImages = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID" });
  }

  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const images = req.files;
    if (!images || images.length === 0) {
      return res.status(400).json({ message: "No images provided" });
    }

    // Check if adding new images would exceed the limit
    if (product.images.length + images.length > 10) {
      return res.status(400).json({ 
        message: `Cannot add ${images.length} images. Product already has ${product.images.length} images. Maximum limit is 10.` 
      });
    }

    const newImageUrls = [];
    for (const file of images) {
      const result = await uploadOnCloudinary(file.path);
      if (!result) {
        return res.status(400).json({ message: "Image upload failed" });
      }
      newImageUrls.push(result.secure_url);
    }

    // Add new images to existing images array
    product.images.push(...newImageUrls);
    await product.save({ validateBeforeSave: false });

    res.status(200).json({ 
      message: `${newImageUrls.length} images added successfully`, 
      data: {
        productId: product._id,
        totalImages: product.images.length,
        newImages: newImageUrls,
        allImages: product.images
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to add images", error: error.message });
  }
};

// Remove specific images from product
const removeProductImages = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID" });
  }

  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    const imageUrls = req.body.imageUrls || req.body.data;
    
    if (!imageUrls || !Array.isArray(imageUrls) || imageUrls.length === 0) {
      return res.status(400).json({ message: "Image URLs array is required" });
    }

    // Check if all provided URLs exist in the product images
    const invalidUrls = imageUrls.filter(url => !product.images.includes(url));
    if (invalidUrls.length > 0) {
      return res.status(400).json({ 
        message: "Some image URLs are not associated with this product",
        invalidUrls: invalidUrls
      });
    }

    // Remove the specified images
    const originalImageCount = product.images.length;
    product.images = product.images.filter(imageUrl => !imageUrls.includes(imageUrl));
    
    await product.save({ validateBeforeSave: false });

    const removedCount = originalImageCount - product.images.length;

    res.status(200).json({ 
      message: `${removedCount} images removed successfully`, 
      data: {
        productId: product._id,
        removedImages: imageUrls,
        remainingImages: product.images,
        totalImagesRemaining: product.images.length
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to remove images", error: error.message });
  }
};

export {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getSearchProducts,
  FilterProducts,
  addProductImages,
  removeProductImages,
  getProductBySlug
};