import React, { useEffect, useState, useContext } from "react";
import { useParams, Link } from "react-router-dom";
import { Tag, ArrowLeft, Package } from "lucide-react";
import ProductCard from "../components/ProductCard";
import { useCurrency } from "../context/CurrencyContext";
import { CartContext } from "../context/CartContext";

const PromotionProducts = () => {
  const { id } = useParams();
  const [products, setProducts] = useState(null);
  const [loading, setLoading] = useState(true);
  const { formatPrice } = useCurrency();
  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    fetch(`/api/marketing/promotions/${id}/products`)
      .then(res => res.json())
      .then(data => {
        setProducts(Array.isArray(data) ? data : []);
      })
      .catch(err => {
        console.error(err);
        setProducts([]);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">A carregar produtos da promoção...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-10 space-y-6">
      <Link
        to="/products"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-purple-600 transition-colors"
      >
        <ArrowLeft size={16} /> Voltar ao Catálogo
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Tag className="text-purple-600" size={26} /> Produtos em Promoção
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Artigos com desconto especial e ofertas por tempo limitado
          </p>
        </div>
        <span className="text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1.5 rounded-xl border border-purple-200">
          {products.length} {products.length === 1 ? 'produto' : 'produtos'}
        </span>
      </div>

      {products.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-slate-100 shadow-sm max-w-md mx-auto">
          <Package size={36} className="text-slate-300 mx-auto mb-2" />
          <h3 className="font-bold text-slate-800 text-sm mb-1">Sem produtos vinculados</h3>
          <p className="text-xs text-slate-400">Esta campanha não possui artigos no momento.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {products.map(p => (
            <ProductCard
              key={p._id}
              product={p}
              formatPrice={formatPrice}
              onAddToCart={addToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PromotionProducts;
