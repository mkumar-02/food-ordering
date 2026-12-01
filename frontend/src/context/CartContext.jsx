import { createContext, useState, useContext } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [restaurantId, setRestaurantId] = useState(null);

  function addToCart(item, restaurant) {

    if (restaurantId && restaurantId !== restaurant.id) {
      const confirm = window.confirm(
        'Your cart contains items from another restaurant. Do you want to clear it and add items from this restaurant?'
      );
      if (!confirm) return;
      setCart([]);
    }

    setRestaurantId(restaurant.id);

    const existingItem = cart.find((cartItem) => cartItem.id === item.id);
    
    if (existingItem) {
      setCart(
        cart.map((cartItem) =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        )
      );
    } else {
      setCart([...cart, { ...item, quantity: 1, restaurant }]);
    }
  }

  function removeFromCart(itemId) {
    const newCart = cart.filter((item) => item.id !== itemId);
    setCart(newCart);
    if (newCart.length === 0) {
      setRestaurantId(null);
    }
  }

  function updateQuantity(itemId, quantity) {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart(
      cart.map((item) =>
        item.id === itemId ? { ...item, quantity } : item
      )
    );
  }

  function clearCart() {
    setCart([]);
    setRestaurantId(null);
  }

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        restaurantId,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}
