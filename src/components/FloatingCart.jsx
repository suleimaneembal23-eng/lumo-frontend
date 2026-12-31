import React, { useContext, useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

const FloatingCart = () => {
    const { cartCount } = useContext(CartContext);
    const navigate = useNavigate();
    const location = useLocation();
    
    const [isAnimating, setIsAnimating] = useState(false);

    // Páginas onde o carrinho flutuante NÃO deve aparecer
    const hiddenRoutes = ['/cart', '/checkout', '/login', '/register', '/product/'];
    const shouldHide = hiddenRoutes.some(route => location.pathname.startsWith(route));

    // Despoleta animação sempre que o cartCount muda
    useEffect(() => {
        if (cartCount > 0) {
            setIsAnimating(true);
            const timer = setTimeout(() => setIsAnimating(false), 400);
            return () => clearTimeout(timer);
        }
    }, [cartCount]);

    if (shouldHide || cartCount === 0) return null;

    return (
        <button
            onClick={() => navigate('/cart')}
            aria-label="Ver Carrinho de Compras"
            className={`
                fixed z-40 bottom-6 right-4 md:bottom-8 md:right-8 
                flex items-center justify-center 
                w-13 h-13 md:w-15 md:h-15 p-3.5
                bg-gradient-to-tr from-purple-600 to-indigo-600 text-white rounded-full 
                shadow-xl shadow-purple-600/30 hover:shadow-2xl hover:shadow-purple-600/50 
                hover:scale-105 active:scale-95 transition-all duration-300
                border-2 border-white/20
                ${isAnimating ? 'animate-bounce' : ''}
            `}
            style={{ WebkitTapHighlightColor: 'transparent' }}
        >
            <ShoppingBag size={24} className="md:w-6 md:h-6" />
            
            <div className={`
                absolute -top-1.5 -right-1.5 
                min-w-5 h-5 px-1.5
                flex items-center justify-center 
                bg-amber-400 text-slate-900 
                text-xs font-black rounded-full 
                shadow-md border border-white
            `}>
                {cartCount}
            </div>
        </button>
    );
};

export default FloatingCart;
