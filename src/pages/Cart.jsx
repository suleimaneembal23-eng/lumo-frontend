import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, ArrowLeft, ShoppingBag, Minus, Plus, Shield, ArrowRight } from 'lucide-react';

import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/Authcontext";
import { useCurrency } from "../context/CurrencyContext";

const Cart = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { cart, loading, updateQuantity, removeItem, clearCart, getTotal } = useContext(CartContext);
  const { formatPrice } = useCurrency();

  const handleCheckout = () => {
    if (!user) {
      navigate("/login?redirect=/checkout");
    } else {
      navigate("/checkout");
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-purple-600 border-t-transparent mb-3"></div>
        <p className="text-slate-400 text-xs font-semibold">A carregar carrinho...</p>
      </div>
    );
  }

  if (!cart || cart.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4 text-center">
        <div className="w-20 h-20 bg-purple-50 rounded-3xl flex items-center justify-center mb-4 text-purple-600">
          <ShoppingBag size={40} />
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-2">O teu carrinho está vazio</h2>
        <p className="text-slate-400 text-xs sm:text-sm mb-6 max-w-xs">
          Ainda não adicionaste nenhum artigo. Espreita a nossa coleção e encontra o teu estilo.
        </p>
        <button
          onClick={() => navigate("/")}
          className="px-6 py-3 bg-purple-600 text-white font-bold text-xs sm:text-sm rounded-xl hover:bg-purple-700 active:scale-95 transition-all shadow-md shadow-purple-200"
        >
          Explorar Produtos
        </button>
      </div>
    );
  }

  const total = getTotal();

  return (
    <div className="min-h-screen pb-24 pt-2 sm:pt-6">
      <div className="container mx-auto max-w-4xl px-2 sm:px-4">

        {/* Top Header */}
        <div className="flex items-center justify-between mb-4 sm:mb-6 px-2">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">Meu Carrinho</h1>
            <span className="px-2 py-0.5 bg-purple-100 text-purple-700 font-bold text-xs rounded-full">
              {cart.length}
            </span>
          </div>

          <button
            onClick={() => navigate("/")}
            className="text-xs font-bold text-purple-600 hover:text-purple-700 flex items-center gap-1 transition-colors"
          >
            <ArrowLeft size={14} /> Continuar a Comprar
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* LISTA DE ITENS */}
          <div className="lg:col-span-2 space-y-3">
            {cart.map((item) => {
              const itemId = item._id || item.productId;
              const imageUrl = item.image?.startsWith('/uploads') ? item.image : (item.image || '/Logo.png');

              return (
                <div
                  key={itemId}
                  className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-3 sm:gap-4 transition-all"
                >
                  {/* Thumbnail imagem */}
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-slate-50 rounded-xl p-1 shrink-0 flex items-center justify-center overflow-hidden">
                    <img
                      src={imageUrl}
                      alt={item.name}
                      className="w-full h-full object-contain mix-blend-multiply"
                    />
                  </div>

                  {/* Informações centrais */}
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-slate-800 text-xs sm:text-sm line-clamp-1">
                      {item.name}
                    </h3>

                    <div className="flex items-center gap-2 mt-0.5 mb-2">
                      {item.selectedSize && (
                        <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                          Tam: {item.selectedSize}
                        </span>
                      )}
                      {item.shopName && (
                        <span className="text-[10px] text-slate-400 truncate max-w-[100px]">
                          {item.shopName}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      {/* Preço Unitário */}
                      <span className="font-black text-slate-900 text-xs sm:text-sm">
                        {formatPrice(item.price * (item.quantity || 1))}
                      </span>

                      {/* Stepper de Quantidade (- 1 +) */}
                      <div className="flex items-center bg-slate-100 rounded-lg p-0.5">
                        <button
                          onClick={() => updateQuantity(itemId, Math.max(1, (item.quantity || 1) - 1))}
                          disabled={item.quantity <= 1}
                          className="w-6 h-6 flex items-center justify-center bg-white rounded-md text-slate-600 shadow-2xs hover:text-purple-600 disabled:opacity-40"
                        >
                          <Minus size={12} />
                        </button>

                        <span className="w-7 text-center font-bold text-xs text-slate-800">
                          {item.quantity || 1}
                        </span>

                        <button
                          onClick={() => updateQuantity(itemId, Math.min(99, (item.quantity || 1) + 1))}
                          className="w-6 h-6 flex items-center justify-center bg-white rounded-md text-slate-600 shadow-2xs hover:text-purple-600"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Botão de Remover */}
                  <button
                    onClick={() => removeItem(itemId)}
                    className="p-1.5 text-slate-300 hover:text-rose-500 transition-colors shrink-0"
                    title="Remover"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}

            {/* Ações inferiores da lista */}
            <div className="flex justify-end pt-2">
              <button
                onClick={clearCart}
                className="text-slate-400 hover:text-rose-500 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Trash2 size={14} /> Esvaziar carrinho
              </button>
            </div>
          </div>

          {/* RESUMO DO PEDIDO (Desktop Card) */}
          <div className="lg:col-span-1">
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
              <h3 className="font-black text-base text-slate-900 border-b border-slate-100 pb-3">
                Resumo do Pedido
              </h3>

              <div className="space-y-2.5 text-xs sm:text-sm">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-bold text-slate-800">{formatPrice(total)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Envio</span>
                  <span className="font-semibold text-emerald-600">Calculado no checkout</span>
                </div>
                <div className="border-t border-slate-100 pt-3 flex justify-between items-baseline">
                  <span className="font-bold text-slate-900 text-sm">Total Estimado</span>
                  <span className="font-black text-purple-700 text-lg sm:text-xl">
                    {formatPrice(total)}
                  </span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full py-3.5 bg-slate-900 hover:bg-purple-600 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-2"
              >
                Prosseguir para Checkout <ArrowRight size={16} />
              </button>

              <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400 pt-1">
                <Shield size={12} className="text-emerald-500" />
                Compra 100% Segura em Portugal
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BARRA FIXA INFERIOR NO MOBILE PARA COMPRA RÁPIDA */}
      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-100 p-3 sm:hidden z-30 shadow-lg flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] text-slate-400 font-semibold block">Total</span>
          <span className="text-base font-black text-purple-700">{formatPrice(total)}</span>
        </div>

        <button
          onClick={handleCheckout}
          className="flex-1 py-3 bg-slate-900 text-white font-bold text-xs rounded-xl shadow-md active:scale-95 flex items-center justify-center gap-1.5"
        >
          Finalizar Compra <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
};

export default Cart;
