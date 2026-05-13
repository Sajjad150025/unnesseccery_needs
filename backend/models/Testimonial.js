const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema({
    author: { type: String, required: true },
    role: { type: String },
    content: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5 },
    avatar: { type: String },
    active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Testimonial', testimonialSchema);
