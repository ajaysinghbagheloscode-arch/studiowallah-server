import Cart from '../models/cartModel.js';
import User from '../models/userModel.js';
import Product from '../models/productModel.js';

const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    if (!productId || !quantity) {
      return res.status(400).json({ message: 'Product ID and quantity are required' });
    }
    
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const cart = await Cart.findById(user.cart);
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }
    
    // Check if product already exists in cart
    const existingProductIndex = cart.products.findIndex(item => 
      item.product.toString() === productId
    );
    
    if (existingProductIndex !== -1) {
      // Product exists, update quantity
      cart.products[existingProductIndex].quantity += quantity;
    } else {
      // Product doesn't exist, add new item
      cart.products.push({ product: productId, quantity });
    }
    
    await cart.save();
    res.status(200).json({ message: 'Product added to cart successfully', data: cart });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

const getCart = async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate('cart');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const cart = await Cart.findById(user.cart).populate('products.product');
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }
    
    const cartProducts = cart.products.map((item) => {
      if (!item.product) return null;
      
      return {
        productId: item.product._id,
        title: item.product.title,
        description: item.product.description,
        price: item.product.price,
        images: item.product.images,
        quantity: item.quantity,
        // Add any other product fields you need
      };
    }).filter(item => item !== null); // Remove null items
    
    res.status(200).json({ message: 'Cart fetched successfully', data: cartProducts });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

const updateCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    if (!productId || !quantity) {
      return res.status(400).json({ message: 'Product ID and quantity are required' });
    }
    
    if (quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1' });
    }
    
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const cart = await Cart.findById(user.cart);
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }
    
    const productIndex = cart.products.findIndex(item => 
      item.product.toString() === productId
    );
    
    if (productIndex === -1) {
      return res.status(404).json({ message: 'Product not found in cart' });
    }
    
    cart.products[productIndex].quantity = quantity;
    await cart.save();
    res.status(200).json({ message: 'Cart updated successfully', data: cart });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required' });
    }
    
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const cart = await Cart.findById(user.cart);
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }
    
    cart.products = cart.products.filter(item => 
      item.product.toString() !== productId
    );
    
    await cart.save();
    res.status(200).json({ message: 'Product removed from cart successfully', data: cart });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

const clearCart = async (req, res) => {
  try {
    const userId = req.userId;
    const user = await User.findById(userId);

    if (!user || !user.cart) {
      return res.status(404).json({ message: "User or cart not found" });
    }

    const cart = await Cart.findById(user.cart);
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }
    
    cart.products = [];
    await cart.save();

    res.status(200).json({ message: "Cart cleared successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to clear cart", error: err.message });
  }
};

export {
  addToCart,
  getCart,
  updateCart,
  removeFromCart,
  clearCart
};