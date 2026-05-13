const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const Category = require('./models/Category');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const categories = [
  { name: 'Portable Fans', description: 'Keep your baby cool and comfortable on the go', order: 1, image: 'https://images.unsplash.com/photo-1619183424395-5381861f4350?auto=format&fit=crop&q=60&w=2070' },
  { name: 'Baby Gear', description: 'Essential accessories for modern parenting', order: 2, image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=60&w=2071' },
  { name: 'Toys', description: 'Safe and educational toys for your little ones', order: 3, image: 'https://images.unsplash.com/photo-1532330393533-443990a51d10?auto=format&fit=crop&q=60&w=2070' }
];

const products = [
  {
    name: "Octopus Stroller Fan",
    description: "Versatile tripod fan with flexible legs. 3 speed settings, USB rechargeable. Perfect for strollers, car seats, and cribs. Delivery: 7-12 Business Days.",
    price: { original: 1850 },
    images: [{ url: "https://images.unsplash.com/photo-1619183424395-5381861f4350?auto=format&fit=crop&q=60&w=2070" }],
    featured: true,
    inventory: { sku: "DROP-FAN-OCT", quantity: 999 }
  },
  {
    name: "Clip-on Mini Fan",
    description: "Strong grip clip-on fan for maximum portability. Ultra-quiet motor ensures baby sleeps undisturbed. Delivery: 7-10 Business Days.",
    price: { original: 1200 },
    images: [{ url: "https://images.unsplash.com/photo-1565151443-32398ffbc75b?auto=format&fit=crop&q=60&w=2070" }],
    featured: true,
    inventory: { sku: "DROP-FAN-CLIP", quantity: 999 }
  },
  {
    name: "Silicone Fruit Teether",
    description: "Soft, food-grade silicone teether in fun fruit shapes. Easy for small hands to hold and soothe sore gums. Delivery: 10-15 Business Days.",
    price: { original: 450 },
    images: [{ url: "https://images.unsplash.com/photo-1596464716127-f2a82984de30?auto=format&fit=crop&q=60&w=2070" }],
    featured: true,
    inventory: { sku: "DROP-TOY-TEETH", quantity: 999 }
  },
  {
    name: "Baby Head Protector",
    description: "Soft mesh backpack style head protection for toddlers learning to walk. Breathable and lightweight. Delivery: 8-14 Business Days.",
    price: { original: 1550 },
    images: [{ url: "https://images.unsplash.com/photo-1532330393533-443990a51d10?auto=format&fit=crop&q=60&w=2070" }],
    featured: true,
    inventory: { sku: "DROP-GEAR-HEAD", quantity: 999 }
  },
  {
    name: "Hanging Sensory Toy",
    description: "Multi-sensory plush toy with rattles and textures. Easily clips onto strollers or car seat handles. Delivery: 10-15 Business Days.",
    price: { original: 980 },
    images: [{ url: "https://images.unsplash.com/photo-1515488764276-beab7607c1e6?auto=format&fit=crop&q=60&w=2070" }],
    featured: true,
    inventory: { sku: "DROP-TOY-HANG", quantity: 999 }
  }
];

const seedDB = async () => {
  try {
    console.log('MONGO_URI:', process.env.MONGO_URI);
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Category.deleteMany();
    await Product.deleteMany();

    const createdCategories = await Category.insertMany(categories);
    console.log('Categories seeded!');

    const productsWithCategories = products.map((product, index) => {
      // Assign categories in order for simplicity
      product.category = createdCategories[index % createdCategories.length]._id;
      return product;
    });

    await Product.insertMany(productsWithCategories);
    console.log('Products seeded!');

    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedDB();
