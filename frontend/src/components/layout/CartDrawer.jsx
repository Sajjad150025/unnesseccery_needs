import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, CreditCard, CheckCircle, Truck } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { createOrder } from '../../services/api';

const CartDrawer = () => {
  const { cart, removeFromCart, clearCart, cartTotal, isCartOpen, setIsCartOpen } = useCart();
  const [step, setStep] = useState('cart'); // cart, checkout, payment, success
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Online'); // Online, COD
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [paymentData, setPaymentData] = useState({
    accountNumber: '',
    pin: ''
  });

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (paymentMethod === 'COD') {
      processOrder();
    } else {
      setStep('payment');
    }
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    processOrder();
  };

  const processOrder = async () => {
    setLoading(true);
    try {
      const orderData = {
        items: cart.map(item => ({
          product: item._id,
          quantity: item.quantity,
          price: item.price.original
        })),
        totalAmount: cartTotal,
        paymentMethod: paymentMethod === 'COD' ? 'COD' : 'Bkash/Nagad',
        customerInfo
      };
      await createOrder(orderData);
      setStep('success');
      clearCart();
    } catch (err) {
      console.error('Checkout error:', err);
    } finally {
      setLoading(false);
    }
  };

  const closeDrawer = () => {
    setIsCartOpen(false);
    setTimeout(() => setStep('cart'), 300);
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/40 z-[100] backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-[101] shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShoppingBag size={20} />
                <h2 className="text-sm font-bold uppercase tracking-[0.2em]">
                  {step === 'success' ? 'Order Confirmed' : 'Your Bag'}
                </h2>
              </div>
              <button onClick={closeDrawer} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {step === 'cart' && (
                <div className="space-y-8">
                  {cart.length === 0 ? (
                    <div className="text-center py-20">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Your bag is empty</p>
                    </div>
                  ) : (
                    cart.map((item) => (
                      <div key={item._id} className="flex space-x-4">
                        <div className="w-20 h-24 bg-gray-50 overflow-hidden">
                          <img src={item.images[0]?.url} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xs font-bold uppercase tracking-wider mb-1">{item.name}</h3>
                          <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-2">{item.quantity} x ৳{item.price.original}</p>
                          <button 
                            onClick={() => removeFromCart(item._id)}
                            className="text-[10px] font-bold text-red-400 uppercase tracking-widest hover:text-red-600 transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                        <div className="text-sm font-bold">৳{item.price.original * item.quantity}</div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {step === 'checkout' && (
                <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-8">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">Shipping Information</h3>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Full Name</label>
                      <input
                        type="text"
                        required
                        value={customerInfo.name}
                        onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})}
                        className="w-full border-b border-gray-100 py-2 focus:outline-none focus:border-black text-xs font-bold uppercase"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Email</label>
                      <input
                        type="email"
                        required
                        value={customerInfo.email}
                        onChange={(e) => setCustomerInfo({...customerInfo, email: e.target.value})}
                        className="w-full border-b border-gray-100 py-2 focus:outline-none focus:border-black text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Phone</label>
                      <input
                        type="tel"
                        required
                        value={customerInfo.phone}
                        onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                        className="w-full border-b border-gray-100 py-2 focus:outline-none focus:border-black text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Delivery Address</label>
                      <textarea
                        required
                        value={customerInfo.address}
                        onChange={(e) => setCustomerInfo({...customerInfo, address: e.target.value})}
                        className="w-full border-b border-gray-100 py-2 focus:outline-none focus:border-black text-xs font-bold leading-relaxed"
                        rows="2"
                      />
                    </div>
                  </div>
                  
                  <div className="pt-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Payment Method</h3>
                    <div className="space-y-3">
                      {/* Online Payment */}
                      <div 
                        onClick={() => setPaymentMethod('Online')}
                        className={`border p-4 flex items-center justify-between cursor-pointer transition-colors ${paymentMethod === 'Online' ? 'border-black' : 'border-gray-100 hover:border-gray-200'}`}
                      >
                        <div className="flex items-center space-x-3">
                          <CreditCard size={18} />
                          <span className="text-[10px] font-bold uppercase tracking-widest">Mobile Banking (Bkash/Nagad)</span>
                        </div>
                        <div className={`w-4 h-4 rounded-full border-4 ${paymentMethod === 'Online' ? 'border-black' : 'border-gray-200'}`}></div>
                      </div>

                      {/* COD */}
                      <div 
                        onClick={() => setPaymentMethod('COD')}
                        className={`border p-4 flex items-center justify-between cursor-pointer transition-colors ${paymentMethod === 'COD' ? 'border-black' : 'border-gray-100 hover:border-gray-200'}`}
                      >
                        <div className="flex items-center space-x-3">
                          <Truck size={18} />
                          <span className="text-[10px] font-bold uppercase tracking-widest">Cash on Delivery</span>
                        </div>
                        <div className={`w-4 h-4 rounded-full border-4 ${paymentMethod === 'COD' ? 'border-black' : 'border-gray-200'}`}></div>
                      </div>
                    </div>
                  </div>
                </form>
              )}

              {step === 'payment' && (
                <div className="space-y-8 animate-fade-in">
                  <div className="bg-pink-600 p-8 text-white rounded-lg">
                    <h3 className="text-lg font-black italic mb-2 tracking-tighter">bKash / Nagad</h3>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-80">Secure Checkout</p>
                  </div>

                  <form id="payment-form" onSubmit={handlePaymentSubmit} className="space-y-6">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Account Number</label>
                      <input
                        type="tel"
                        required
                        placeholder="01XXXXXXXXX"
                        value={paymentData.accountNumber}
                        onChange={(e) => setPaymentData({...paymentData, accountNumber: e.target.value})}
                        className="w-full border-b border-gray-100 py-3 focus:outline-none focus:border-black text-sm font-bold tracking-widest"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">PIN</label>
                      <input
                        type="password"
                        required
                        maxLength="4"
                        placeholder="****"
                        value={paymentData.pin}
                        onChange={(e) => setPaymentData({...paymentData, pin: e.target.value})}
                        className="w-full border-b border-gray-100 py-3 focus:outline-none focus:border-black text-sm font-bold tracking-widest"
                      />
                    </div>
                    <p className="text-[9px] text-gray-400 uppercase leading-relaxed tracking-wider">
                      By clicking complete, you authorize the payment of ৳{cartTotal} for your order at Unnesseccery Needs.
                    </p>
                  </form>
                </div>
              )}

              {step === 'success' && (
                <div className="text-center py-20 flex flex-col items-center">
                  <CheckCircle size={60} className="text-green-500 mb-6" />
                  <h3 className="text-xl font-bold uppercase tracking-[0.2em] mb-4">Thank You</h3>
                  <p className="text-xs text-gray-500 leading-relaxed uppercase tracking-widest max-w-[240px]">
                    Your order has been received. We'll contact you shortly for confirmation.
                  </p>
                  <button 
                    onClick={closeDrawer}
                    className="mt-12 bg-black text-white px-10 py-4 text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-gray-800 transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              )}
            </div>

            {/* Footer */}
            {step !== 'success' && cart.length > 0 && (
              <div className="p-6 border-t border-gray-100 bg-gray-50">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400">Total</span>
                  <span className="text-xl font-bold">৳{cartTotal}</span>
                </div>
                
                {step === 'cart' ? (
                  <button 
                    onClick={() => setStep('checkout')}
                    className="w-full bg-black text-white py-5 text-[10px] font-bold uppercase tracking-[0.4em] hover:bg-gray-800 transition-all"
                  >
                    Proceed to Checkout
                  </button>
                ) : step === 'checkout' ? (
                  <button 
                    form="checkout-form"
                    type="submit"
                    disabled={loading}
                    className="w-full bg-black text-white py-5 text-[10px] font-bold uppercase tracking-[0.4em] hover:bg-gray-800 transition-all disabled:bg-gray-100 disabled:text-gray-300"
                  >
                    {loading ? 'Processing...' : paymentMethod === 'COD' ? 'Complete Order' : 'Go to Payment'}
                  </button>
                ) : (
                  <button 
                    form="payment-form"
                    type="submit"
                    disabled={loading}
                    className="w-full bg-black text-white py-5 text-[10px] font-bold uppercase tracking-[0.4em] hover:bg-gray-800 transition-all disabled:bg-gray-100 disabled:text-gray-300"
                  >
                    {loading ? 'Processing...' : 'Complete Payment'}
                  </button>
                )}
                
                {step !== 'cart' && (
                  <button 
                    onClick={() => setStep(step === 'payment' ? 'checkout' : 'cart')}
                    className="w-full mt-4 text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-black transition-colors"
                  >
                    {step === 'payment' ? 'Back to Shipping' : 'Back to Bag'}
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
