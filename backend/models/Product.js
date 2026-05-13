const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: {
        original: { type: Number, required: true },
        discounted: { type: Number },
        currency: { type: String, default: 'BDT' }
    },
    images: [{
        url: { type: String, required: true },
        alt: { type: String }
    }],
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    inventory: {
        sku: { type: String, unique: true },
        quantity: { type: Number, default: 0 },
        inStock: { type: Boolean, default: true }
    },
    tags: [String],
    ratings: {
        average: { type: Number, default: 0 },
        count: { type: Number, default: 0 }
    }
}, { timestamps: true });

// Index for search and performance
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, active: 1 });
productSchema.index({ featured: 1, active: 1 });

module.exports = mongoose.model('Product', productSchema);
