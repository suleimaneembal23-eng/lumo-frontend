import React, { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import { Heart, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { AuthContext } from "../../context/Authcontext";
import { CartContext } from "../../context/CartContext";
import { useCurrency } from "../../context/CurrencyContext";
import ProductCard from "../../components/ProductCard";

const MyFavorites = () => {
  const { user } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);
  const { formatPrice } = useCurrency();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFavorites = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/favorites`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setFavorites(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Erro ao carregar favoritos:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (productId) => {
    if (!user) return;
    // Otimismo de UI
    const original = favorites;
    setFavorites(prev => prev.filter(p => p._id !== productId));

    try {
      const res = await fetch(`/api/favorites/${productId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (!res.ok) {
        setFavorites(original);
      } else {
        window.localStorage.setItem("updateFavorites", Date.now());
      }
    } catch (err) {
      console.error(err);
      setFavorites(original);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Heart className="text-rose-500 fill-rose-500" size={28} />
            Meus Favoritos
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {favorites.length} {favorites.length === 1 ? 'produto guardado' : 'produtos guardados'} na sua lista de desejos
          </p>
        </div>
        <Link
          to="/products"
          className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 bg-purple-50 text-purple-700 text-xs font-bold rounded-xl hover:bg-purple-100 transition-colors"
        >
          Ver Todos os Produtos <ArrowRight size={14} />
        </Link>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">A carregar favoritos...</span>
        </div>
      ) : favorites.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-slate-100 shadow-sm max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4">
            <Heart size={32} />
          </div>
          <h3 className="text-lg font-black text-slate-900 mb-1">A sua lista de favoritos está vazia</h3>
          <p className="text-xs sm:text-sm text-slate-500 mb-6">
            Guarde aqui as suas camisas preferidas para comprá-las mais tarde.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center justify-center w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-sm rounded-2xl shadow-lg shadow-purple-600/25 active:scale-95 transition-all"
          >
            Explorar Produtos
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {favorites.map((product) => (
            <div key={product._id} className="relative group">
              <ProductCard
                product={product}
                formatPrice={formatPrice}
                onAddToCart={addToCart}
              />
              {/* Quick Remove Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  handleRemoveFavorite(product._id);
                }}
                title="Remover dos favoritos"
                className="absolute top-2 left-2 z-20 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm text-rose-500 border border-slate-100 shadow-sm flex items-center justify-center hover:bg-rose-50 hover:scale-105 active:scale-95 transition-all"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyFavorites;
