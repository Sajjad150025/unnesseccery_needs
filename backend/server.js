const path = require('path');
const dotenv = require('dotenv');

// Load env vars from the explicit path
dotenv.config({ path: path.join(__dirname, '.env') });

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(helmet({
    crossOriginResourcePolicy: false,
}));
app.use(morgan('dev'));

// Static folder
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Database connection
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB connected successfully');
    } catch (err) {
        console.error('MongoDB connection error:', err.message);
        process.exit(1);
    }
};

connectDB();

// Basic Route
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to E-Commerce API' });
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
// app.use('/api/hero', require('./routes/heroRoutes'));
// app.use('/api/sections', require('./routes/sectionRoutes'));
// app.use('/api/banners', require('./routes/bannerRoutes'));
// app.use('/api/testimonials', require('./routes/testimonialRoutes'));
// app.use('/api/newsletter', require('./routes/newsletterRoutes'));
// app.use('/api/analytics', require('./routes/analyticsRoutes'));
// app.use('/api/config', require('./routes/configRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
