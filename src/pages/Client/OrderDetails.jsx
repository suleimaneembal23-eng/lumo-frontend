import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { 
  Package, Clock, CheckCircle, Truck, Home, XCircle, 
  ArrowLeft, MessageCircle, Copy, AlertCircle, MapPin, CreditCard, ChevronRight, 
  Building2, Check 
} from "lucide-react";
import { useCurrency } from "../../context/CurrencyContext";
import { SettingsContext } from "../../context/SettingsContext";

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);
  const { formatPrice } = useCurrency();
  const { settings } = useContext(SettingsContext);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token") || localStorage.getItem("userToken");
        const res = await fetch(`/api/orders/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error("Pedido não encontrado ou sem permissão");
        const data = await res.json();
        setOrder(data);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchOrder();
  }, [id]);

  const copyText = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(text);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return { bg: "bg-amber-50 text-amber-700 border-amber-200", label: "Pendente", step: 0 };
      case "confirmed":
        return { bg: "bg-blue-50 text-blue-700 border-blue-200", label: "Confirmado", step: 1 };
      case "paid":
        return { bg: "bg-indigo-50 text-indigo-700 border-indigo-200", label: "Pago", step: 1 };
      case "shipped":
        return { bg: "bg-purple-50 text-purple-700 border-purple-200", label: "Em Trânsito / Enviado", step: 2 };
      case "ready_for_pickup":
        return { bg: "bg-emerald-50 text-emerald-700 border-emerald-200", label: "Pronto p/ Levantamento", step: 2 };
      case "delivered":
        return { bg: "bg-green-50 text-green-700 border-green-200", label: "Entregue", step: 3 };
      case "cancelled":
        return { bg: "bg-rose-50 text-rose-700 border-rose-200", label: "Cancelado", step: -1 };
      default:
        return { bg: "bg-slate-50 text-slate-700 border-slate-200", label: status || "Pendente", step: 0 };
    }
  };

  const packageSteps = [
    { title: "Pendente", icon: <Clock size={14} /> },
    { title: "Confirmado", icon: <CheckCircle size={14} /> },
    { title: "Em Trânsito", icon: <Truck size={14} /> },
    { title: "Entregue", icon: <Home size={14} /> },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-purple-600 border-t-transparent"></div>
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">A carregar detalhes...</span>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-md mx-auto text-center py-16 px-4">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
          <AlertCircle size={32} />
        </div>
        <h2 className="text-xl font-black text-slate-900 mb-2">Pedido não encontrado</h2>
        <p className="text-xs sm:text-sm text-slate-500 mb-6">{error || "Não conseguimos localizar este pedido."}</p>
        <button
          onClick={() => navigate('/profile/orders')}
          className="px-6 py-3 bg-purple-600 text-white font-bold text-sm rounded-xl hover:bg-purple-700 active:scale-95 transition-all"
        >
          Voltar aos meus pedidos
        </button>
      </div>
    );
  }

  const packages = order.shopOrders && order.shopOrders.length > 0 
    ? order.shopOrders 
    : [{
        shopName: "Lumo Central",
        originCity: "Lisboa",
        estimatedDelivery: "3 a 5 dias úteis",
        trackingCode: `TRK-${order._id?.slice(-6).toUpperCase()}`,
        status: order.status || "pending",
        items: order.items || []
      }];

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-6 py-4 sm:py-8 space-y-6">
      {/* Top back nav */}
      <button
        onClick={() => navigate('/profile/orders')}
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-purple-600 transition-colors"
      >
        <ArrowLeft size={16} /> Voltar aos Pedidos
      </button>

      {/* Main Order Card */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-100 shadow-xs space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase">ENCOMENDA</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
                {packages.length} {packages.length === 1 ? 'Pacote' : 'Pacotes Divididos'}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              #{order._id?.slice(-6).toUpperCase()}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Efetuado em {new Date(order.createdAt).toLocaleString("pt-PT")}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-xs text-slate-400 block">Total</span>
            <span className="text-xl sm:text-2xl font-black text-purple-700">{formatPrice(order.totalPrice)}</span>
          </div>
        </div>

        {/* PACOTES DIVIDIDOS (ESTILO SHEIN) */}
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Pacotes e Rastreamento ({packages.length})
            </h3>
            <span className="text-[11px] text-purple-600 font-semibold">
              Rastreamento individual por vendedor
            </span>
          </div>

          {packages.map((pkg, idx) => {
            const statusInfo = getStatusBadge(pkg.status);
            const isCancelled = pkg.status === 'cancelled';
            const vendorCity = pkg.originCity || (pkg.shopId?.vendorInfo?.pickupAddress?.city) || "Lisboa";
            const deliveryEstimate = pkg.estimatedDelivery || (pkg.shopId?.vendorInfo?.shippingSettings?.deliveryTime) || "3 a 5 dias úteis";
            const storeName = pkg.shopName || (pkg.shopId?.vendorInfo?.storeName) || "Loja Parceira";

            return (
              <div 
                key={idx} 
                className="border border-slate-100 rounded-3xl p-4 sm:p-6 bg-slate-50/50 space-y-4"
              >
                {/* Package Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/50 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-purple-600 text-white font-black text-[10px] uppercase">
                        Pacote {idx + 1} de {packages.length}
                      </span>
                      <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                        <Building2 size={15} className="text-purple-600" />
                        {storeName}
                      </h4>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1.5">
                      <span className="flex items-center gap-1">
                        <MapPin size={12} className="text-purple-600" /> Enviado de: <strong className="text-slate-700">{vendorCity}</strong>
                      </span>
                      <span>&bull;</span>
                      <span className="font-semibold text-emerald-700">
                        ⏱️ Previsão: {deliveryEstimate}
                      </span>
                    </div>
                  </div>

                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold border self-start sm:self-auto ${statusInfo.bg}`}>
                    {statusInfo.label}
                  </span>
                </div>

                {/* Tracking code */}
                {pkg.trackingCode && (
                  <div className="flex items-center justify-between p-2.5 bg-white rounded-xl text-xs border border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 font-semibold">Código de Rastreio:</span>
                      <span className="font-mono font-bold text-purple-700">{pkg.trackingCode}</span>
                    </div>
                    <button
                      onClick={() => copyText(pkg.trackingCode)}
                      className="text-slate-500 hover:text-purple-600 p-1 flex items-center gap-1 font-semibold text-[11px]"
                    >
                      {copiedCode === pkg.trackingCode ? (
                        <>
                          <Check size={13} className="text-emerald-600" />
                          <span className="text-emerald-600">Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy size={13} />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Progress Timeline */}
                {!isCancelled && (
                  <div className="py-2">
                    <div className="grid grid-cols-4 gap-1 text-center">
                      {packageSteps.map((st, i) => {
                        const isPassed = statusInfo.step >= i;
                        const isCurrent = statusInfo.step === i;
                        return (
                          <div key={i} className="flex flex-col items-center">
                            <div
                              className={`w-7 h-7 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-xs font-bold mb-1.5 transition-all ${
                                isCurrent
                                  ? "bg-purple-600 text-white shadow-md shadow-purple-600/30 scale-105"
                                  : isPassed
                                  ? "bg-purple-100 text-purple-700"
                                  : "bg-slate-200/70 text-slate-400"
                              }`}
                            >
                              {st.icon}
                            </div>
                            <span
                              className={`text-[10px] sm:text-xs font-bold truncate max-w-full ${
                                isCurrent ? "text-purple-600 font-black" : isPassed ? "text-slate-800" : "text-slate-400"
                              }`}
                            >
                              {st.title}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Items in this package */}
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                    Artigos neste pacote ({pkg.items?.length || 0})
                  </span>
                  <div className="space-y-2">
                    {pkg.items?.map((item, index) => {
                      const img = item.image || item.productId?.image || "/Logo.png";
                      return (
                        <div key={index} className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-slate-100">
                          <div className="w-12 h-12 rounded-lg bg-slate-50 border border-slate-100 overflow-hidden shrink-0 p-0.5">
                            <img
                              src={img.startsWith('/uploads') ? img : (img || "/Logo.png")}
                              alt={item.name}
                              className="w-full h-full object-contain mix-blend-multiply"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h5 className="font-bold text-slate-900 text-xs truncate">{item.name}</h5>
                            <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2">
                              {item.size && <span>Tam: <strong className="text-slate-800">{item.size}</strong></span>}
                              <span>Qtd: <strong className="text-slate-800">{item.quantity}</strong></span>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="font-black text-slate-900 text-xs">{formatPrice(item.price)}</span>
                            <span className="block text-[10px] text-slate-400">Total: {formatPrice(item.price * (item.quantity || 1))}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Address and Shipping */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              <MapPin size={16} className="text-purple-600" /> Morada de Entrega
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {order.shippingAddress?.line1}
              {order.shippingAddress?.line2 && `, ${order.shippingAddress.line2}`}
              <br />
              {order.shippingAddress?.city}, {order.shippingAddress?.country || "Portugal"}
            </p>
            {order.shippingAddress?.phone && (
              <p className="text-xs text-slate-500 mt-1 font-semibold">
                Tel: {order.shippingAddress.phone}
              </p>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              <CreditCard size={16} className="text-purple-600" /> Método de Pagamento
            </div>
            <p className="text-xs sm:text-sm text-slate-700 font-bold uppercase">
              {order.paymentMethod === 'orange_money' ? 'Orange Money Bissau' : order.paymentMethod === 'transfer' ? 'Transferência Bancária' : order.paymentMethod || 'Pagamento Seguro'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Envio: <strong className="text-slate-700 uppercase">{order.shippingMethod || "Standard"}</strong>
            </p>
          </div>
        </div>

        {/* Pending payment instruction & WhatsApp CTA */}
        {order.status === 'pending' && (
          <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 space-y-3">
            <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
              <AlertCircle size={18} /> Instruções de Pagamento
            </div>
            <p className="text-xs text-amber-900 leading-relaxed">
              O seu pedido está reservado! Efetue o pagamento e envie o comprovativo para confirmarmos o envio dos seus pacotes:
            </p>

            {order.paymentMethod === 'orange_money' && (
              <div className="p-3 bg-white rounded-xl border border-amber-200 text-xs">
                <span className="text-slate-500">Número Orange Money:</span>
                <div className="flex items-center justify-between font-mono font-black text-amber-600 text-sm mt-0.5">
                  <span>{settings?.paymentConfig?.orangeMoneyNumber || "+351 900 000 000"}</span>
                  <button
                    onClick={() => copyText(settings?.paymentConfig?.orangeMoneyNumber || "+351 900 000 000")}
                    className="p-1 hover:bg-slate-100 rounded text-slate-500"
                  >
                    <Copy size={14} />
                  </button>
                </div>
              </div>
            )}

            {order.paymentMethod === 'transfer' && (
              <div className="p-3 bg-white rounded-xl border border-amber-200 text-xs">
                <span className="text-slate-500">IBAN:</span>
                <div className="flex items-center justify-between font-mono font-bold text-slate-800 text-xs mt-0.5">
                  <span className="truncate">{settings?.paymentConfig?.iban || "PT50 0000 0000 0000 0000 0000 0"}</span>
                  <button
                    onClick={() => copyText(settings?.paymentConfig?.iban || "PT50 0000 0000 0000 0000 0000 0")}
                    className="p-1 hover:bg-slate-100 rounded text-slate-500 shrink-0"
                  >
                    <Copy size={14} />
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={() => {
                const msg = `Olá! Quero enviar o comprovativo da minha encomenda #${order._id.slice(-6).toUpperCase()}. O valor é ${formatPrice(order.totalPrice)}.`;
                const whatsappNumber = settings?.contactPhone?.replace(/\D/g, '') || "351900000000";
                window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`, '_blank');
              }}
              className="w-full py-3.5 bg-[#25D366] hover:bg-[#20ba59] active:scale-95 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 transition-all text-xs sm:text-sm"
            >
              <MessageCircle size={18} />
              Enviar Comprovativo pelo WhatsApp
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default OrderDetails;
