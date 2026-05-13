import React, { useState, useEffect, useRef } from 'react';
import { createProduct, getCategories, uploadImage, getOrders, getProducts, updateProduct, deleteProduct, login } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Check, AlertCircle, Lock, ShoppingBag, PlusCircle, LayoutDashboard, User, Edit2, Trash2, List } from 'lucide-react';

const AdminDashboard = () => {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [password, setPassword] = useState('');
  const [view, setView] = useState('dashboard'); // dashboard, addProduct, manageProducts, orders
  const [products, setProducts] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: { original: '' },
    images: [{ url: '' }],
    category: '',
    featured: false,
  });
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, orderRes, prodRes] = await Promise.all([
          getCategories(),
          getOrders(),
          getProducts({ limit: 100 })
        ]);
        setCategories(catRes.data);
        setOrders(orderRes.data);
        setProducts(prodRes.data);
      } catch (err) {
        console.error('Error fetching data:', err);
      }
    };
    if (isAuthorized) fetchData();
  }, [isAuthorized, view]);

  useEffect(() => {
    const auth = localStorage.getItem('adminAuth');
    if (auth === 'true') {
      setIsAuthorized(true);
    }
  }, []);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(password);
      setIsAuthorized(true);
      localStorage.setItem('adminAuth', 'true');
      setMessage({ type: '', text: '' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Invalid password' });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    setIsAuthorized(false);
    setPassword('');
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === 'price') {
      setFormData({ ...formData, price: { original: Number(value) } });
    } else {
      setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const handleFileUpload = async (file) => {
    setUploading(true);
    setMessage({ type: '', text: '' });
    try {
      const response = await uploadImage(file);
      setFormData({ ...formData, images: [{ url: response.data }] });
      setMessage({ type: 'success', text: 'Image uploaded successfully' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to upload image' });
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (product) => {
    setFormData({
      name: product.name,
      description: product.description,
      price: { original: product.price.original },
      images: product.images,
      category: product.category._id || product.category,
      featured: product.featured,
    });
    setEditId(product._id);
    setIsEditing(true);
    setView('addProduct');
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(id);
        setProducts(products.filter(p => p._id !== id));
        setMessage({ type: 'success', text: 'Product deleted successfully' });
      } catch (err) {
        setMessage({ type: 'error', text: 'Failed to delete product' });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.images[0].url) {
      setMessage({ type: 'error', text: 'Please upload an image first' });
      return;
    }
    setLoading(true);
    try {
      if (isEditing) {
        await updateProduct(editId, formData);
        setMessage({ type: 'success', text: 'Product updated successfully!' });
      } else {
        await createProduct(formData);
        setMessage({ type: 'success', text: 'Product created successfully!' });
      }
      setFormData({
        name: '',
        description: '',
        price: { original: '' },
        images: [{ url: '' }],
        category: '',
        featured: false,
      });
      setIsEditing(false);
      setEditId(null);
      setTimeout(() => setView('manageProducts'), 2000);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Operation failed' });
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md w-full border border-gray-100 p-12 text-center">
          <Lock size={40} className="mx-auto mb-6 text-gray-300" />
          <h1 className="text-xl font-bold uppercase tracking-[0.3em] mb-8">Owner Access</h1>
          <form onSubmit={handlePasswordSubmit} className="space-y-6">
            <input
              type="password"
              placeholder="ENTER PASSWORD"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border-b border-gray-200 py-3 text-center focus:outline-none focus:border-black text-xs tracking-[0.5em]"
              required
            />
            {message.text && <p className="text-[10px] text-red-500 font-bold uppercase tracking-widest">{message.text}</p>}
            <button 
              disabled={loading}
              className="w-full bg-black text-white py-4 text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-gray-800 transition-colors disabled:bg-gray-400"
            >
              {loading ? 'Authorizing...' : 'Authorize'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-100 p-8 flex flex-col">
        <h2 className="text-xs font-black uppercase tracking-[0.3em] mb-12 text-gray-400">Admin Panel</h2>
        <nav className="space-y-4 flex-1">
          <button 
            onClick={() => setView('dashboard')}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors ${view === 'dashboard' ? 'bg-black text-white' : 'text-gray-400 hover:text-black'}`}
          >
            <LayoutDashboard size={16} />
            <span>Overview</span>
          </button>
          <button 
            onClick={() => setView('addProduct')}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors ${view === 'addProduct' ? 'bg-black text-white' : 'text-gray-400 hover:text-black'}`}
          >
            <PlusCircle size={16} />
            <span>Add Product</span>
          </button>
          <button 
            onClick={() => setView('manageProducts')}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors ${view === 'manageProducts' ? 'bg-black text-white' : 'text-gray-400 hover:text-black'}`}
          >
            <List size={16} />
            <span>Manage Products</span>
          </button>
          <button 
            onClick={() => setView('orders')}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors ${view === 'orders' ? 'bg-black text-white' : 'text-gray-400 hover:text-black'}`}
          >
            <ShoppingBag size={16} />
            <span>Orders</span>
          </button>
        </nav>
        <div className="pt-8 border-t border-gray-50 flex flex-col space-y-4">
          <div className="flex items-center space-x-3 text-gray-400">
            <User size={16} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Admin Mode</span>
          </div>
          <button 
            onClick={handleLogout}
            className="text-[10px] font-bold uppercase tracking-widest text-red-400 hover:text-red-600 transition-colors text-left px-4"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-12 overflow-y-auto">
        <AnimatePresence mode="wait">
          {view === 'dashboard' && (
            <motion.div key="dashboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <h1 className="text-2xl font-bold uppercase tracking-[0.2em] mb-12">Store Overview</h1>
              <div className="grid grid-cols-3 gap-8">
                <div className="bg-white p-8 border border-gray-100 shadow-sm">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Total Sales</p>
                  <p className="text-3xl font-bold">৳{orders.reduce((sum, o) => sum + o.totalAmount, 0)}</p>
                </div>
                <div className="bg-white p-8 border border-gray-100 shadow-sm">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Total Orders</p>
                  <p className="text-3xl font-bold">{orders.length}</p>
                </div>
                <div className="bg-white p-8 border border-gray-100 shadow-sm">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Active Products</p>
                  <p className="text-3xl font-bold">{products.length}</p>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'manageProducts' && (
            <motion.div key="manageProducts" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <h1 className="text-2xl font-bold uppercase tracking-[0.2em] mb-12">Manage Products</h1>
              
              {message.text && (
                <div className={`mb-8 p-4 text-[10px] font-bold uppercase tracking-widest flex items-center space-x-2 ${message.type === 'success' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                  {message.type === 'success' ? <Check size={14} /> : <AlertCircle size={14} />}
                  <span>{message.text}</span>
                </div>
              )}

              <div className="bg-white border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-50">
                      <th className="px-8 py-6 text-[10px] font-bold uppercase tracking-widest text-gray-400">Product</th>
                      <th className="px-8 py-6 text-[10px] font-bold uppercase tracking-widest text-gray-400">Category</th>
                      <th className="px-8 py-6 text-[10px] font-bold uppercase tracking-widest text-gray-400">Price</th>
                      <th className="px-8 py-6 text-[10px] font-bold uppercase tracking-widest text-gray-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product._id} className="border-b border-gray-50 last:border-0 group hover:bg-gray-50 transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex items-center space-x-4">
                            <img src={product.images[0]?.url} alt="" className="w-12 h-12 object-cover bg-gray-50" />
                            <span className="text-xs font-bold uppercase tracking-widest">{product.name}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <span className="text-[10px] font-medium uppercase tracking-widest text-gray-500">{product.category?.name || 'Uncategorized'}</span>
                        </td>
                        <td className="px-8 py-6">
                          <span className="text-xs font-bold tracking-widest">৳{product.price.original}</span>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center space-x-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleEdit(product)} className="p-2 hover:bg-black hover:text-white transition-all">
                              <Edit2 size={14} />
                            </button>
                            <button onClick={() => handleDelete(product._id)} className="p-2 hover:bg-red-500 hover:text-white transition-all text-red-500">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {view === 'addProduct' && (
            <motion.div key="addProduct" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="max-w-2xl">
              <h1 className="text-2xl font-bold uppercase tracking-[0.2em] mb-12">{isEditing ? 'Edit Product' : 'New Product'}</h1>
              
              {message.text && (
                <div className={`mb-8 p-4 text-[10px] font-bold uppercase tracking-widest flex items-center space-x-2 ${message.type === 'success' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                  {message.type === 'success' ? <Check size={14} /> : <AlertCircle size={14} />}
                  <span>{message.text}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="bg-white p-10 border border-gray-100 space-y-10 shadow-sm">
                <div className="space-y-4">
                  <label className="block text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400">Product Image</label>
                  <div
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current.click()}
                    className={`relative h-64 border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center cursor-pointer group ${
                      dragActive ? 'border-black bg-gray-50' : 'border-gray-100 hover:border-gray-300'
                    }`}
                  >
                    {formData.images[0].url ? (
                      <div className="absolute inset-0 p-2">
                        <img src={formData.images[0].url} alt="Preview" className="w-full h-full object-contain" />
                        <button onClick={(e) => { e.stopPropagation(); setFormData({...formData, images: [{url: ''}]}); }} className="absolute top-4 right-4 bg-white p-2 rounded-full shadow-sm hover:bg-black hover:text-white transition-colors">
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <>
                        <Upload size={32} className={`mb-4 transition-colors ${dragActive ? 'text-black' : 'text-gray-200 group-hover:text-gray-400'}`} />
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 group-hover:text-gray-600">
                          {uploading ? 'Uploading...' : 'Drag & Drop or Click to Upload'}
                        </p>
                      </>
                    )}
                    <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
                  </div>
                </div>

                <div className="space-y-8">
                  <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="PRODUCT NAME" className="w-full border-b border-gray-100 py-3 focus:outline-none focus:border-black text-xs font-bold uppercase tracking-widest" required />
                  <textarea name="description" value={formData.description} onChange={handleChange} placeholder="DESCRIPTION" className="w-full border-b border-gray-100 py-3 focus:outline-none focus:border-black text-xs leading-relaxed text-gray-500" rows="2" required />
                  <div className="grid grid-cols-2 gap-12">
                    <input type="number" name="price" value={formData.price.original} onChange={handleChange} placeholder="PRICE (৳)" className="w-full border-b border-gray-100 py-3 focus:outline-none focus:border-black text-xs font-bold" required />
                    <select name="category" value={formData.category} onChange={handleChange} className="w-full border-b border-gray-100 py-3 focus:outline-none focus:border-black text-[10px] font-bold uppercase tracking-widest bg-transparent" required>
                      <option value="">SELECT CATEGORY</option>
                      {categories.map((cat) => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
                    </select>
                  </div>
                </div>

                <button type="submit" disabled={loading || uploading} className="w-full bg-black text-white py-5 text-[10px] font-bold uppercase tracking-[0.4em] hover:bg-gray-800 transition-all disabled:bg-gray-100 disabled:text-gray-300">
                  {loading ? (isEditing ? 'Updating...' : 'Creating...') : (isEditing ? 'Update Product' : 'Publish Product')}
                </button>
              </form>
            </motion.div>
          )}

          {view === 'orders' && (
            <motion.div key="orders" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <h1 className="text-2xl font-bold uppercase tracking-[0.2em] mb-12">Recent Orders</h1>
              <div className="bg-white border border-gray-100 overflow-hidden shadow-sm">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-400">Order ID</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-400">Customer</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-400">Items</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-400">Amount</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-400">Method</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-gray-400">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {orders.map((order) => (
                      <tr key={order._id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-6 text-[10px] font-mono font-bold text-gray-400 uppercase">{order._id.slice(-8)}</td>
                        <td className="px-6 py-6">
                          <p className="text-xs font-bold uppercase tracking-wider">{order.customerInfo.name}</p>
                          <p className="text-[10px] text-gray-400">{order.customerInfo.phone}</p>
                        </td>
                        <td className="px-6 py-6 text-xs font-medium text-gray-500">{order.items.length} items</td>
                        <td className="px-6 py-6 text-xs font-bold">৳{order.totalAmount}</td>
                        <td className="px-6 py-6 text-[10px] font-bold uppercase tracking-widest text-gray-400">{order.paymentInfo.method}</td>
                        <td className="px-6 py-6 text-[10px] font-bold uppercase tracking-widest">
                          <span className={`px-3 py-1 rounded-full ${order.status === 'paid' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'}`}>
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {orders.length === 0 && (
                  <div className="py-20 text-center text-[10px] font-bold uppercase tracking-widest text-gray-300">No orders found</div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AdminDashboard;
