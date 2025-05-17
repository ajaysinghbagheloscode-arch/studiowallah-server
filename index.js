import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import connectDB from './src/config/dbConfig.js';
import categoryRoute from './src/routes/categoryRoute.js';
import subCategoryRoute from './src/routes/subCategoryRoute.js';
import productRoute from './src/routes/productRoute.js';
import authRoute from './src/routes/authRoute.js';
import userRoute from './src/routes/userRoute.js';
import authenticate from './src/middlewares/authMiddleware.js';
import addressRoute from './src/routes/addressRoute.js';
import reviewRoute from './src/routes/reviewRoute.js';
import cartRoute from './src/routes/cartRoute.js';
import couponRoutes from './src/routes/couponRoutes.js';
import orderRoute from './src/routes/orderRoute.js';
import transactionRoute from './src/routes/transactionRoute.js';

dotenv.config({
  path: './.env',
});

const app = express();

app.get('/', (req, res) => {
  res.send('Server Running!');
});

// const allowedOrigins = [
//   process.env.NEXT_FRONTEND_URL,
//   "https://gift-ginnie-website-8b8l.vercel.app/",
//   'http://localhost:3001',
//   'http://localhost:3000',
//   'https://your-frontend-domain.com',
//   'https://your-admin-domain.com'
// ];

// app.use(cors({
//   origin: function (origin, callback) {
//     if (!origin || allowedOrigins.includes(origin)) {
//       callback(null, true);
//     } else {
//       callback(new Error('Not allowed by CORS'));
//     }
//   },
//   credentials: true
// }));

app.use(cors({
  origin: '*',
  credentials: true // Set to false because credentials are not allowed with wildcard origin (*)
}));


// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));
app.use(cors({origin:true, credentials:true}));

// Routes
app.use('/api/category', categoryRoute);
app.use('/api/subCategory', subCategoryRoute);
app.use('/api/product', productRoute);
app.use('/api/auth',authRoute);
app.use('/api/user',userRoute);
app.use('/api/address',authenticate,addressRoute);
app.use('/api/review',authenticate,reviewRoute);
app.use('/api/cart',authenticate,cartRoute);
app.use('/api/coupons', couponRoutes);
app.use('/api/order',authenticate,orderRoute);
app.use('/api/transaction',authenticate,transactionRoute);

app.listen(process.env.PORT || 5001, () => {
  connectDB();
  console.log(`Server is running on port ${process.env.PORT}`);
});
