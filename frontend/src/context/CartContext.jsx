import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('trendfit_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try {
      const saved = localStorage.getItem('trendfit_coupon');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('trendfit_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    if (appliedCoupon) {
      localStorage.setItem('trendfit_coupon', JSON.stringify(appliedCoupon));
    } else {
      localStorage.removeItem('trendfit_coupon');
    }
  }, [appliedCoupon]);

  const addToCart = (product, variant = null, quantity = 1) => {
    setCartItems(prev => {
      const variantId = variant ? variant.id : null;
      const existingIndex = prev.findIndex(item => item.product.id === product.id && item.variantId === variantId);

      const price = variant ? parseFloat(variant.final_price) : parseFloat(product.discount_price);
      const size = variant ? variant.size : 'Standard';
      const color = variant ? variant.color_name : 'Default';

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        return [...prev, {
          product,
          variantId,
          size,
          color,
          price,
          quantity,
          image: product.primary_image || (product.images?.[0]?.image)
        }];
      }
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (productId, variantId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId, variantId);
      return;
    }
    setCartItems(prev => prev.map(item => {
      if (item.product.id === productId && item.variantId === variantId) {
        return { ...item, quantity: newQuantity };
      }
      return item;
    }));
  };

  const removeFromCart = (productId, variantId) => {
    setCartItems(prev => prev.filter(item => !(item.product.id === productId && item.variantId === variantId)));
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
  };

  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const deliveryFee = subtotal >= 799 || subtotal === 0 ? 0 : 49;
  const discountAmount = appliedCoupon ? parseFloat(appliedCoupon.discount_amount || 0) : 0;
  const totalAmount = Math.max(0, (subtotal - discountAmount) + deliveryFee);
  const totalItemCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      appliedCoupon,
      setAppliedCoupon,
      subtotal,
      deliveryFee,
      discountAmount,
      totalAmount,
      totalItemCount,
      isCartOpen,
      setIsCartOpen
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
