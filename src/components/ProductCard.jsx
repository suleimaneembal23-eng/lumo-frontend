import React, { useContext, useState } from 'react';
import { ShoppingBag, Heart, Star, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SettingsContext } from '../context/SettingsContext';

const ProductCard = ({ product, formatPrice, onAddToCart, user }) => {
  const { settings } = useContext(SettingsContext);
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);

  if (!product) return null;

  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (!product.inStock) return;
    onAddToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const discountPercent = product.onSale && product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : product.discountPercent || 0;

  const imageUrl = product.image?.startsWith('/uploads') ? product.image : (product.image || '/Logo.png');

  return (
    <div
      onClick={() => navigate(`/product/${product._id}`)}
      className="group relative bg-white rounded-2xl sm:rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col border border-slate-100 overflow-hidden active:scale-[0.98]"
    >
      {/* Imagem Container */}
      <div className="relative aspect-square overflow-hidden bg-slate-50/80 p-2 sm:p-4 flex items-center justify-center">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Badges Flutuantes */}
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-col gap-1 z-10">
          {product.onSale && (
            <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-bold text-white bg-rose-500 rounded-full shadow-sm">
              -{discountPercent}%
            </span>
          )}
          {!product.inStock && (
            <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-bold bg-slate-900 text-white rounded-full shadow-sm">
              Esgotado
            </span>
          )}
          {product.isNew && (
            <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-bold bg-emerald-500 text-white rounded-full shadow-sm">
              Novo
            </span>
          )}
        </div>

        {/* Categoria / Loja badge top right */}
        {product.shopName && (
          <span className="absolute top-2 right-2 sm:top-3 sm:right-3 px-2 py-0.5 text-[10px] font-semibold text-slate-600 bg-white/90 backdrop-blur-sm rounded-full shadow-xs border border-slate-100 hidden sm:inline-block truncate max-w-[90px]">
            {product.shopName}
          </span>
        )}
      </div>

      {/* Detalhes do Produto */}
      <div className="p-3 sm:p-4 flex flex-col flex-grow justify-between gap-2">
        <div>
          {/* Categoria */}
          <p className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1 truncate">
            {Array.isArray(product.category) ? product.category[0] : (product.category || 'Moda')}
          </p>

          {/* Nome */}
          <h3 className="font-semibold text-slate-800 text-xs sm:text-sm leading-snug line-clamp-2 group-hover:text-purple-600 transition-colors">
            {product.name}
          </h3>
        </div>

        {/* Preço e Botão de Ação */}
        <div className="pt-2 border-t border-slate-50 flex items-center justify-between gap-2">
          <div className="flex flex-col min-w-0">
            {product.onSale && product.originalPrice && (
              <span className="text-[10px] sm:text-xs text-slate-400 line-through truncate">
                {formatPrice(product.originalPrice)}
              </span>
            )}
            <span className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
              {formatPrice(product.price)}
            </span>
          </div>

          {/* Botão de Compra Rápida (Sempre acessível no telemóvel!) */}
          <button
            onClick={handleAddToCart}
            disabled={!product.inStock}
            title={product.inStock ? "Adicionar ao carrinho" : "Produto esgotado"}
            className={`shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all shadow-sm ${
              added
                ? 'bg-emerald-500 text-white scale-110'
                : product.inStock
                ? 'bg-slate-900 text-white hover:bg-purple-600 active:scale-90'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            {added ? <Check size={16} /> : <ShoppingBag size={15} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
