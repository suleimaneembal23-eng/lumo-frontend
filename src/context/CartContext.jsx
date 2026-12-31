import { createContext, useContext, useEffect, useState } from "react";
import { AuthContext } from "./Authcontext";
import { cartService } from "../services/cartService";

export const CartContext = createContext();
export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);

  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  // Calcula o total real de unidades somando as quantidades de todos os itens
  const calculateCount = (cartData) => {
    const items = cartData?.items || [];
    return items.reduce((sum, item) => sum + (parseInt(item.quantity, 10) || 1), 0);
  };

  // Carregar Carrinho (Backend para utilizador autenticado, LocalStorage para visitante)
  useEffect(() => {
    const loadCart = async () => {
      setLoading(true);
      if (user) {
        try {
          const data = await cartService.getCart();
          const validCart = data && Array.isArray(data.items) ? data : { items: [] };
          setCart(validCart);
          setCartCount(calculateCount(validCart));
        } catch (error) {
          console.error('Erro ao carregar carrinho do backend:', error);
          setCart({ items: [] });
          setCartCount(0);
        }
      } else {
        try {
          const localCart = localStorage.getItem("guest_cart");
          if (localCart) {
            const parsedCart = JSON.parse(localCart);
            const validCart = parsedCart && Array.isArray(parsedCart.items) ? parsedCart : { items: [] };
            setCart(validCart);
            setCartCount(calculateCount(validCart));
          } else {
            setCart({ items: [] });
            setCartCount(0);
          }
        } catch (err) {
          console.error("Erro ao carregar carrinho local:", err);
          setCart({ items: [] });
          setCartCount(0);
        }
      }
      setLoading(false);
    };

    loadCart();
  }, [user]);

  // Guardar carrinho local do visitante
  const saveLocalCart = (newCart) => {
    localStorage.setItem("guest_cart", JSON.stringify(newCart));
    setCart(newCart);
    setCartCount(calculateCount(newCart));
  };

  const addToCart = async (product) => {
    setLoading(true);
    let success = false;
    const addedQty = Math.max(1, parseInt(product.quantity, 10) || 1);

    if (user) {
      try {
        const updatedCart = await cartService.addToCart({
          productId: product.id || product._id,
          name: product.name,
          image: product.image || '/Logo.png',
          price: product.price,
          selectedSize: product.selectedSize || 'Único',
          quantity: addedQty,
          customization: product.customization,
          shopId: product.shopId,
          shopName: product.shopName
        });
        setCart(updatedCart);
        setCartCount(calculateCount(updatedCart));
        success = true;
      } catch (error) {
        console.error('Erro ao adicionar ao carrinho (backend):', error);
      }
    } else {
      try {
        const currentItems = [...(cart.items || [])];
        const prodId = (product.id || product._id)?.toString();
        const finalSize = product.selectedSize || 'Único';

        const existingItemIndex = currentItems.findIndex(
          item => (item.productId?.toString() === prodId || item.id?.toString() === prodId) && 
                  (item.selectedSize === finalSize)
        );

        if (existingItemIndex > -1) {
          currentItems[existingItemIndex].quantity = Math.min(
            99, 
            (parseInt(currentItems[existingItemIndex].quantity, 10) || 0) + addedQty
          );
        } else {
          currentItems.push({
            productId: prodId,
            _id: Date.now().toString(),
            name: product.name,
            image: product.image || '/Logo.png',
            price: product.price,
            selectedSize: finalSize,
            quantity: addedQty,
            customization: product.customization,
            shopId: product.shopId,
            shopName: product.shopName
          });
        }

        saveLocalCart({ items: currentItems });
        success = true;
      } catch (err) {
        console.error("Erro ao adicionar ao carrinho (local):", err);
      }
    }
    setLoading(false);
    return success;
  };

  const updateQuantity = async (itemId, quantity) => {
    setLoading(true);
    const newQty = Math.max(1, Math.min(99, parseInt(quantity, 10) || 1));

    if (user) {
      try {
        const updatedCart = await cartService.updateQuantity(itemId, newQty);
        setCart(updatedCart);
        setCartCount(calculateCount(updatedCart));
      } catch (error) {
        console.error('Update qty error:', error);
      }
    } else {
      const currentItems = (cart.items || []).map(item => {
        if (item._id === itemId || item.productId === itemId || item.productId?.toString() === itemId) {
          return { ...item, quantity: newQty };
        }
        return item;
      });
      saveLocalCart({ items: currentItems });
    }
    setLoading(false);
    return true;
  };

  const removeItem = async (itemId) => {
    setLoading(true);
    if (user) {
      try {
        const updatedCart = await cartService.removeItem(itemId);
        setCart(updatedCart);
        setCartCount(calculateCount(updatedCart));
      } catch (error) {
        console.error('Remove item error:', error);
      }
    } else {
      const currentItems = (cart.items || []).filter(
        item => item._id !== itemId && item.productId !== itemId && item.productId?.toString() !== itemId
      );
      saveLocalCart({ items: currentItems });
    }
    setLoading(false);
    return true;
  };

  const clearCart = async () => {
    setLoading(true);
    if (user) {
      try {
        const updatedCart = await cartService.clearCart();
        setCart(updatedCart || { items: [] });
        setCartCount(0);
      } catch (error) {
        console.error('Clear cart error:', error);
      }
    } else {
      saveLocalCart({ items: [] });
    }
    setLoading(false);
    return true;
  };

  const getTotal = () => {
    if (!cart?.items) return 0;
    return cart.items.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
  };

  return (
    <CartContext.Provider
      value={{
        cart: cart?.items || [],
        cartData: cart,
        cartCount,
        loading,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        getTotal
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
