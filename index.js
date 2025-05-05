import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import connectDB from './src/config/dbConfig.js';
import categoryRoute from './src/routes/categoryRoute.js';
import subCategoryRoute from './src/routes/subCategoryRoute.js';
import productRoute from './src/routes/productRoute.js';
import authRoute from './src/routes/authRoute.js'
import couponRoutes from './src/routes/couponRoutes.js';
dotenv.config({
  path: './.env',
});

const app = express();

app.get('/', (req, res) => {
  res.send('Server Running!');
});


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
app.use('/api/coupons', couponRoutes);

app.listen(process.env.PORT || 5001, () => {
  connectDB();
  console.log(`Server is running on port ${process.env.PORT}`);
});