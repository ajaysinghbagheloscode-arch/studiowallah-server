import Product from "../models/productModel.js";
import mongoose from "mongoose";
import uploadOnCloudinary from "../utils/media/uploadImage.js";

const createProduct = async (req, res) => {
  try {
    const { title, description, stock, categoryId } = req.body;

    if (!title || !description || !categoryId) {
      return res.status(400).json({ message: "Title, description, stock, and categoryId are required" });
    }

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

    const newProduct = new Product({
      title,
      description,
      images: imageUrls,
      category: categoryId,
      stock
    });

    await newProduct.save();
    res.status(201).json({ message: "Product created successfully", data: newProduct });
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

const updateProduct = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID" });
  }

  const { title, description, category, stock } = req.body;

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

    await product.deleteOne();
    res.json({ message: "Product removed" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


export {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getSearchProducts,
  FilterProducts
};