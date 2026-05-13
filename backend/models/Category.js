const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String },
    image: { type: String },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 }
}, { timestamps: true });

categorySchema.index({ active: 1, order: 1 });

module.exports = mongoose.model('Category', categorySchema);
