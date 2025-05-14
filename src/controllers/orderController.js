import Order from '../models/orderModel.js';
import User from '../models/userModel.js';
import Product from '../models/productModel.js';
import Address from '../models/addressModel.js';
import razorpay from '../config/razorpayConfig.js';
import Coupon from '../models/couponsModel.js';
import Cart from '../models/cartModel.js';
import { sendEmail } from '../utils/mail/mailer.js';

const createOrder = async (req, res) => {
  try {
    const { couponId } = req.body;
    const userId = req.userId;
    const user = await User.findById(userId);
    const addressId = user.addresses[0];
    const cart = await Cart.findById(user.cart);
    const products = [];
    let totalAmount = 0;
    let priceToPay = 0;
    let discount = 0;

    if (couponId) {
      const coupon = await Coupon.findById(couponId);
      if (!coupon) {
        return res.status(400).json({ message: "Coupon not found" });
      }
      const isValid = await coupon.isValid();
      if (!isValid) {
        return res.status(400).json({ message: "Coupon is not valid" });
      }
      discount = coupon.discountValue;
    }
    for (const item of cart.products) {
      const product = await Product.findById(item.product);
      const variant = product.variants.find((variant) => variant._id.toString() === item.variant.toString());
      products.push({
        product: product._id,
        variant: variant._id,
        title: product.title,
        description: variant.description,
        price: variant.price,
        color: variant.color,
        images: variant.images,
        isGift: variant.isGift,
        quantity: item.quantity,
      });
      totalAmount += variant.price * item.quantity;
    }
    if (!products.length) {
      return res.status(400).json({ message: "No products in cart" });
    }
    priceToPay = totalAmount - discount;
    const razorpayOrder = await razorpay.orders.create({
      amount: priceToPay * 100,
      currency: "INR",
      receipt: "Receipt No. #1234" + Date.now(),
    });
    const address = await Address.findById(addressId);
    if (!address) {
      return res.status(400).json({ message: "Address not found" });
    }
    const newOrder = await Order.create({
      user: userId,
      products,
      address: address._id,
      paymentStatus: "Pending",
      status: "placed",
      totalAmount,
      priceToPay,
      razorpayOrderId: razorpayOrder.id,
      discount,
      coupon: couponId,
    });
    await Cart.findByIdAndUpdate(user.cart, { products: [] });
    const val = {
      customerName: user.name,
      orderId: newOrder._id,
      orderDate: new Date().toLocaleDateString(),
      paymentStatus: newOrder.paymentStatus,
      shippingAddress: `${address.addressLine1}, ${address.addressLine2}, ${address.zipCode}, ${address.city}, ${address.state}, ${address.country}`,
      items: products,
      totalAmount: priceToPay
    };
    await sendEmail({ email: user.email, emailType: "ORDER_PLACED", val });
    res.status(201).json({ message: "Order created successfully", order: newOrder });
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate("user");
    res.status(200).json({ message: 'Orders fetched successfully', orders:orders });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

const getUserOrders = async (req, res) => {
  const userId = req.userId;
  try {
    const orders = await Order.find({ user: userId });
    if (!orders) {
      return res.status(404).json({ message: 'No orders found' });
    }
    res.status(200).json({ message: 'Orders fetched successfully', orders: orders });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id).populate("address");
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.status(200).json({ message: 'Order fetched successfully', order: order });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

const getOrderByIdByAdmin = async (req, res) => {
  console.log("Request Body:", req.body);
  
  try {
    const { id } = req.body;

    // ✅ Correct usage of findById
    const order = await Order.findById(id).populate("address");
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.status(200).json({ message: 'Order fetched successfully', order: order });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}

const getOrderByIdByAdmin = async (req, res) => {
  console.log("Request Body:", req.body);
  
  try {
    const { id } = req.body;

    // ✅ Correct usage of findById
    const order = await Order.findById(id).populate("address");
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.status(200).json({ message: 'Order fetched successfully', order: order });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}



const updateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, paymentStatus } = req.body;
    if (!status && !paymentStatus) {
      return res.status(400).json({ message: "Please provide order status or payment status" });
    }
    const order = await Order.findById(id).populate('user address');
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    const val = {
      customerName: order.user.name,
      orderId: order._id,
      createdAt: new Date(order.createdAt),
      shippingAddress: `${order.address.addressLine1}, ${order.address.addressLine2}, ${order.address.zipCode}, ${order.address.city}, ${order.address.state}, ${order.address.country}`,
      items:order.products
    };
    if (status) {
      if (status === "Shipped") {
        await sendEmail({email:order.user.email,emailType:'ORDER_SHIPPED',val});
      }
      if (status === "Delivered") {
        await sendEmail({email:order.user.email,emailType:'ORDER_DELIVERED',val});
      }
      if (status === "Cancelled") {
        await sendEmail({email:order.user.email,emailType:'ORDER_CANCELLED',val});
      }
      order.status = status || order.status;
    }
    order.paymentStatus = paymentStatus || order.paymentStatus;
    await order.save();
    res.status(200).json({ message: "Order updated successfully", order: order });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedOrder = await Order.findByIdAndDelete(id);
    if (!deletedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.status(200).json({ message: "Order deleted successfully", order: deletedOrder });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

export {
  createOrder,
  getAllOrders,
  getOrderById,
  getUserOrders,
  updateOrder,
  deleteOrder,
  getOrderByIdByAdmin
}