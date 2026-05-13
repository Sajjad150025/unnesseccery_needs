import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getProducts, getCategories } from '../../services/api';
import { useCart } from '../../hooks/useCart';

const ProductGrid = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          getProducts({ limit: 12 }),
          getCategories()
        ]);
        setProducts(prodRes.data);
        setCategories(catRes.data);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load products. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  const filteredProducts = selectedCategory === 'All' 
    ? products 
    : products.filter(p => p.category?.name === selectedCategory);

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-24 text-center text-red-500">
        {error}
      </div>
    );
  }

  return (
    <section className="py-24 bg-white border-t border-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-2xl font-bold mb-8 uppercase tracking-[0.2em]">Our Collection</h2>
          
          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-8 mb-16">
            <button 
              onClick={() => setSelectedCategory('All')}
              className={`text-[10px] font-bold uppercase tracking-[0.3em] pb-2 border-b-2 transition-all ${
                selectedCategory === 'All' ? 'border-black text-black' : 'border-transparent text-gray-300 hover:text-gray-500'
              }`}
            >
              All
            </button>
            {categories.map((category) => (
              <button 
                key={category._id}
                onClick={() => setSelectedCategory(category.name)}
                className={`text-[10px] font-bold uppercase tracking-[0.3em] pb-2 border-b-2 transition-all ${
                  selectedCategory === category.name ? 'border-black text-black' : 'border-transparent text-gray-300 hover:text-gray-500'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-16">
          <AnimatePresence mode='popLayout'>
            {filteredProducts.map((product, index) => (
              <motion.div
                key={product._id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="group cursor-pointer"
              >
                <div className="aspect-[3/4] overflow-hidden bg-gray-100 mb-4 relative">
                  <img
                    src={product.images[0]?.url}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <button 
                    onClick={() => addToCart(product)}
                    className="absolute bottom-4 left-4 right-4 bg-white py-3 text-xs font-bold uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-black hover:text-white"
                  >
                    Add to Cart
                  </button>
                </div>
                <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">{product.category?.name}</p>
                <h3 className="font-medium text-gray-900 mb-1">{product.name}</h3>
                <p className="text-gray-600">৳{product.price.original}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-20 text-[10px] font-bold uppercase tracking-widest text-gray-300">
            No products found in this category.
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductGrid;
