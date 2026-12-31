import React, { useState, useContext } from 'react';
import { 
  Search, Package, CheckCircle, Clock, Truck, Home, MapPin, 
  AlertCircle, MessageCircle, Copy, Check, Building2, ChevronRight, ShoppingBag 
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { SettingsContext } from '../context/SettingsContext';
import { useCurrency } from '../context/CurrencyContext';

const OrderTracking = () => {
  const [orderId, setOrderId] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [trackingData, setTrackingData] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);
  const { settings } = useContext(SettingsContext);
  const { formatPrice } = useCurrency();

  const handleTrack = async (e) => {
    e.preventDefault();
    setError(null);
    setTrackingData(null);
    setLoading(true);

    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: orderId.trim(), email: email.trim() })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Erro ao rastrear pedido. Verifique o código e o email.');
      }

      setTrackingData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(text);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const siteName = settings?.siteName || 'LumoBissau';

  const getStatusStep = (status) => {
    switch (status) {
      case 'pending': return 0;
      case 'confirmed': return 1;
      case 'paid': return 1;
      case 'shipped': return 2;
      case 'ready_for_pickup': return 2;
      case 'delivered': return 3;
      default: return 0;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending': return { label: 'Pendente', bg: 'bg-amber-50 text-amber-700 border-amber-200' };
      case 'confirmed': return { label: 'Confirmado', bg: 'bg-blue-50 text-blue-700 border-blue-200' };
      case 'paid': return { label: 'Pago', bg: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
      case 'shipped': return { label: 'Em Trânsito / Enviado', bg: 'bg-purple-50 text-purple-700 border-purple-200' };
      case 'ready_for_pickup': return { label: 'Pronto p/ Levantamento', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      case 'delivered': return { label: 'Entregue', bg: 'bg-green-50 text-green-700 border-green-200' };
      case 'cancelled': return { label: 'Cancelado', bg: 'bg-rose-50 text-rose-700 border-rose-200' };
      default: return { label: status || 'Processando', bg: 'bg-slate-50 text-slate-700 border-slate-200' };
    }
  };

  const packageSteps = [
    { label: "Pendente", icon: <Clock size={14} /> },
    { label: "Confirmado", icon: <CheckCircle size={14} /> },
    { label: "Em Trânsito", icon: <Truck size={14} /> },
    { label: "Entregue", icon: <Home size={14} /> },
  ];

  const packages = trackingData?.shopOrders && trackingData.shopOrders.length > 0 
    ? trackingData.shopOrders 
    : (trackingData ? [{
        shopName: "LumoBissau Central",
        originCity: "Bissau",
        estimatedDelivery: "3 a 5 dias úteis",
        trackingCode: `TRK-${trackingData._id?.slice(-6).toUpperCase()}`,
        status: trackingData.status || "pending",
        items: trackingData.items || []
      }] : []);

  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center px-3 sm:px-6 py-6 sm:py-12">
      <Helmet>
        <title>Rastrear Pedido | {siteName}</title>
        <meta name="description" content={`Acompanhe os pacotes da sua entrega na ${siteName} em tempo real.`} />
      </Helmet>

      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-100 to-indigo-100 text-purple-600 flex items-center justify-center mx-auto mb-3 shadow-inner">
            <Package size={28} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Rastreamento de Encomendas</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Acompanhe cada pacote da sua compra de forma independente, com estimativas de entrega e status por vendedor.
          </p>
        </div>

        {/* Search Form Card */}
        <div className="bg-white rounded-3xl shadow-xs border border-slate-100 p-5 sm:p-7 mb-6">
          <form onSubmit={handleTrack} className="space-y-4">
            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs sm:text-sm text-rose-700 font-medium flex items-center gap-2">
                <AlertCircle size={18} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Código do Pedido ou Código de Rastreio (TRK-...)
              </label>
              <input
                type="text"
                placeholder="Ex: 65a8f... ou TRK-481920"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500 focus:bg-white text-xs sm:text-sm transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Email da Compra (opcional)
              </label>
              <input
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500 focus:bg-white text-xs sm:text-sm transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 active:scale-95 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-purple-200 transition-all flex items-center justify-center gap-2 disabled:opacity-70 mt-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
              ) : (
                <>
                  <Search size={18} /> Rastrear Encomenda
                </>
              )}
            </button>
          </form>
        </div>

        {/* Tracking Result - DIVIDIDO POR PACOTES (ESTILO SHEIN) */}
        {trackingData && (
          <div className="space-y-4 animate-slide-up">
            
            {/* Global Order Summary Banner */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">ENCOMENDA</span>
                <h3 className="text-base font-black text-slate-900">
                  #{trackingData._id?.slice(-6).toUpperCase()}
                </h3>
                <span className="text-[11px] text-slate-400">
                  Comprado em {new Date(trackingData.createdAt).toLocaleDateString("pt-PT")}
                </span>
              </div>
              <div className="flex items-center gap-3 self-end sm:self-auto">
                <span className="text-xs font-bold text-purple-700 bg-purple-50 border border-purple-100 px-3 py-1 rounded-xl">
                  {packages.length} {packages.length === 1 ? 'Pacote' : 'Pacotes Divididos'}
                </span>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">Total</span>
                  <span className="text-sm font-black text-slate-900">{formatPrice(trackingData.totalPrice)}</span>
                </div>
              </div>
            </div>

            {/* Sub-orders / Packages List (Shein style) */}
            {packages.map((pkg, idx) => {
              const statusInfo = getStatusBadge(pkg.status);
              const currentStep = getStatusStep(pkg.status);
              const isCancelled = pkg.status === 'cancelled';
              const vendorCity = pkg.originCity || (pkg.shopId?.vendorInfo?.pickupAddress?.city) || "Bissau";
              const deliveryEstimate = pkg.estimatedDelivery || (pkg.shopId?.vendorInfo?.shippingSettings?.deliveryTime) || "3 a 5 dias úteis";
              const storeName = pkg.shopName || (pkg.shopId?.vendorInfo?.storeName) || "Loja Parceira";

              return (
                <div 
                  key={idx} 
                  className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-xs space-y-4"
                >
                  {/* Package Top bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-lg bg-purple-600 text-white font-black text-[10px] uppercase tracking-wider">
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
                        <span className="flex items-center gap-1 font-semibold text-emerald-700">
                          ⏱️ Previsão: {deliveryEstimate}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${statusInfo.bg}`}>
                        {statusInfo.label}
                      </span>
                    </div>
                  </div>

                  {/* Tracking Code with Copy */}
                  {pkg.trackingCode && (
                    <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400 font-semibold">Código de Rastreio:</span>
                        <span className="font-mono font-bold text-purple-700">{pkg.trackingCode}</span>
                      </div>
                      <button
                        onClick={() => copyToClipboard(pkg.trackingCode)}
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

                  {/* Package Stepper Timeline */}
                  {!isCancelled && (
                    <div className="py-2">
                      <div className="grid grid-cols-4 gap-1 text-center">
                        {packageSteps.map((st, i) => {
                          const isPassed = currentStep >= i;
                          const isCurrent = currentStep === i;
                          return (
                            <div key={i} className="flex flex-col items-center">
                              <div
                                className={`w-7 h-7 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-xs font-bold mb-1.5 transition-all ${
                                  isCurrent
                                    ? "bg-purple-600 text-white shadow-md shadow-purple-600/30 scale-105"
                                    : isPassed
                                    ? "bg-purple-100 text-purple-700"
                                    : "bg-slate-100 text-slate-400"
                                }`}
                              >
                                {st.icon}
                              </div>
                              <span
                                className={`text-[10px] sm:text-xs font-bold truncate max-w-full ${
                                  isCurrent ? "text-purple-600 font-black" : isPassed ? "text-slate-800" : "text-slate-400"
                                }`}
                              >
                                {st.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Items in this Package */}
                  <div className="pt-1">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                      Artigos neste pacote ({pkg.items?.length || 0})
                    </span>
                    <div className="space-y-2">
                      {pkg.items?.map((it, itIdx) => {
                        const img = it.image || it.productId?.image || '/Logo.png';
                        return (
                          <div
                            key={itIdx}
                            className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50/80 border border-slate-100"
                          >
                            <div className="w-12 h-12 rounded-lg bg-white overflow-hidden shrink-0 border border-slate-200/50 p-0.5">
                              <img
                                src={img.startsWith('/uploads') ? img : (img || '/Logo.png')}
                                alt={it.name}
                                className="w-full h-full object-contain mix-blend-multiply"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h5 className="font-bold text-slate-800 text-xs truncate">{it.name}</h5>
                              <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2">
                                {it.size && <span>Tam: <strong>{it.size}</strong></span>}
                                <span>Qtd: <strong>{it.quantity || 1}</strong></span>
                              </div>
                            </div>
                            <span className="font-black text-slate-900 text-xs shrink-0">
                              {formatPrice(it.price * (it.quantity || 1))}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* WhatsApp Support CTA */}
            <div className="pt-2">
              <button
                onClick={() => {
                  const msg = `Olá! Gostaria de falar sobre o rastreio do meu pedido #${trackingData._id.slice(-6).toUpperCase()}.`;
                  const whatsappNumber = settings?.contactPhone?.replace(/\D/g, '') || "245955000000";
                  window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`, '_blank');
                }}
                className="w-full py-3.5 bg-[#25D366] hover:bg-[#20ba59] active:scale-95 text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 transition-all text-xs sm:text-sm"
              >
                <MessageCircle size={18} />
                Dúvidas sobre os seus pacotes? Fale no WhatsApp
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderTracking;
