import React, { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import { 
  Package, Clock, CheckCircle, Truck, Home, XCircle, 
  ChevronRight, ArrowLeft, ExternalLink, MessageCircle, Copy, AlertCircle, X
} from "lucide-react";
import { useCurrency } from "../../context/CurrencyContext";
import { SettingsContext } from "../../context/SettingsContext";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const { formatPrice } = useCurrency();
  const { settings } = useContext(SettingsContext);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem("userToken");
        const res = await fetch(`/api/orders/user`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setOrders(Array.isArray(data) ? data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) : []);
      } catch (err) {
        console.error("Erro ao carregar pedidos:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return {
          bg: "bg-amber-500/10 text-amber-600 border-amber-500/20",
          label: "Pendente",
          icon: <Clock size={14} className="text-amber-500" />
        };
      case "confirmed":
        return {
          bg: "bg-blue-500/10 text-blue-600 border-blue-500/20",
          label: "Confirmado",
          icon: <CheckCircle size={14} className="text-blue-500" />
        };
      case "paid":
        return {
          bg: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
          label: "Pago",
          icon: <CheckCircle size={14} className="text-emerald-500" />
        };
      case "shipped":
        return {
          bg: "bg-purple-500/10 text-purple-600 border-purple-500/20",
          label: "Enviado",
          icon: <Truck size={14} className="text-purple-500" />
        };
      case "delivered":
        return {
          bg: "bg-green-500/10 text-green-700 border-green-500/20",
          label: "Entregue",
          icon: <Home size={14} className="text-green-600" />
        };
      case "cancelled":
        return {
          bg: "bg-rose-500/10 text-rose-600 border-rose-500/20",
          label: "Cancelado",
          icon: <XCircle size={14} className="text-rose-500" />
        };
      default:
        return {
          bg: "bg-slate-500/10 text-slate-600 border-slate-500/20",
          label: status || "Pendente",
          icon: <Clock size={14} className="text-slate-500" />
        };
    }
  };

  const copyText = (text) => {
    navigator.clipboard.writeText(text);
    alert("Copiado com sucesso!");
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Package className="text-purple-600" size={28} />
            Meus Pedidos
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Consulte o estado das suas encomendas e recibos de compra
          </p>
        </div>
        <Link
          to="/products"
          className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 bg-purple-50 text-purple-700 text-xs font-bold rounded-xl hover:bg-purple-100 transition-colors"
        >
          Explorar Loja
        </Link>
      </div>

      {/* Orders Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">A carregar pedidos...</span>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-slate-100 shadow-sm max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-4">
            <Package size={32} />
          </div>
          <h3 className="text-lg font-black text-slate-900 mb-1">Ainda não fez nenhuma encomenda</h3>
          <p className="text-xs sm:text-sm text-slate-500 mb-6">
            Explore o nosso catálogo com centenas de camisas oficiais e produtos exclusivos.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center justify-center w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-sm rounded-2xl shadow-lg shadow-purple-600/25 active:scale-95 transition-all"
          >
            Começar a Comprar
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const status = getStatusBadge(order.status);
            const orderCode = order._id ? order._id.slice(-6).toUpperCase() : "N/A";
            const dateStr = new Date(order.createdAt).toLocaleDateString("pt-PT", {
              day: "2-digit",
              month: "short",
              year: "numeric"
            });

            return (
              <div
                key={order._id}
                className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer"
                onClick={() => {
                  setSelectedOrder(order);
                  setModalVisible(true);
                }}
              >
                {/* Top Row: ID, Date, Status */}
                <div className="flex items-center justify-between gap-2 border-b border-slate-50 pb-3 mb-3">
                  <div>
                    <span className="text-xs font-mono font-bold text-slate-400">PEDIDO</span>
                    <h3 className="text-sm sm:text-base font-black text-slate-900">#{orderCode}</h3>
                    <span className="text-[11px] text-slate-400">{dateStr}</span>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${status.bg}`}>
                      {status.icon}
                      {status.label}
                    </span>
                    <div className="text-sm sm:text-base font-black text-purple-600 mt-1">
                      {formatPrice(order.totalPrice)}
                    </div>
                  </div>
                </div>

                {/* Items preview */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                    {order.items?.slice(0, 3).map((item, idx) => (
                      <div key={idx} className="relative flex-shrink-0 w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 overflow-hidden">
                        <img
                          src={item.image || item.productId?.image || "/placeholder.png"}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      </div>
                    ))}
                    {(order.items?.length || 0) > 3 && (
                      <span className="text-xs font-bold text-slate-400 px-2 py-1 bg-slate-100 rounded-lg">
                        +{order.items.length - 3}
                      </span>
                    )}
                    <span className="text-xs text-slate-600 font-medium pl-1 hidden sm:inline">
                      {order.items?.length || 0} {order.items?.length === 1 ? 'artigo' : 'artigos'}
                    </span>
                  </div>

                  <button className="flex items-center gap-1 text-xs font-bold text-purple-600 hover:text-purple-700 bg-purple-50 px-3 py-2 rounded-xl flex-shrink-0">
                    Detalhes <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Order Detail Modal / Bottom Sheet */}
      {modalVisible && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full sm:max-w-2xl max-h-[90vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up">
            
            {/* Modal Header */}
            <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center font-black">
                  <Package size={20} />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-base sm:text-lg">
                    Pedido #{selectedOrder._id?.slice(-6).toUpperCase()}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {new Date(selectedOrder.createdAt).toLocaleString("pt-PT")}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setModalVisible(false)}
                className="w-8 h-8 rounded-full bg-slate-200/80 text-slate-600 flex items-center justify-center hover:bg-slate-300"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 text-xs sm:text-sm">
              
              {/* Status pill */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="font-semibold text-slate-600">Estado da Encomenda</span>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(selectedOrder.status).bg}`}>
                  {getStatusBadge(selectedOrder.status).icon}
                  {getStatusBadge(selectedOrder.status).label}
                </span>
              </div>

              {/* Items List */}
              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-xs mb-3">Itens Encomendados</h4>
                <div className="space-y-2.5">
                  {selectedOrder.items?.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                      <div className="w-14 h-14 rounded-xl bg-white border border-slate-100 overflow-hidden flex-shrink-0">
                        <img
                          src={item.image || item.productId?.image || "/placeholder.png"}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h5 className="font-bold text-slate-900 truncate">{item.name}</h5>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                          <span>Tam: <strong>{item.size || item.selectedSize || "N/A"}</strong></span>
                          <span>&bull;</span>
                          <span>Qtd: <strong>{item.quantity}</strong></span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="font-bold text-slate-900">{formatPrice(item.price)}</div>
                        <div className="text-[11px] text-slate-400">Total: {formatPrice(item.price * item.quantity)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery info */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-xs">Morada & Entrega</h4>
                <p className="text-slate-600">
                  {selectedOrder.shippingAddress?.line1}
                  {selectedOrder.shippingAddress?.line2 && `, ${selectedOrder.shippingAddress.line2}`}
                  <br />
                  {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.country || "Portugal"}
                </p>
                <div className="pt-2 border-t border-slate-200/60 flex justify-between text-xs text-slate-500">
                  <span>Método de envio:</span>
                  <span className="font-bold text-slate-700 uppercase">{selectedOrder.shippingMethod || "Entrega Normal"}</span>
                </div>
              </div>

              {/* Financial summary */}
              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 space-y-1.5">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span>{formatPrice(selectedOrder.totalPrice - (selectedOrder.shippingPrice || 0))}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Taxa de Envio:</span>
                  <span>{formatPrice(selectedOrder.shippingPrice || 0)}</span>
                </div>
                <div className="flex justify-between font-black text-slate-900 text-base pt-2 border-t border-purple-200/50">
                  <span>Total Pago:</span>
                  <span className="text-purple-600">{formatPrice(selectedOrder.totalPrice)}</span>
                </div>
              </div>

              {/* Pending Payment Instructions */}
              {selectedOrder.status === 'pending' && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-3">
                  <div className="flex items-center gap-2 text-amber-800 font-bold text-xs uppercase tracking-wider">
                    <AlertCircle size={16} /> Aguardando Pagamento
                  </div>
                  <p className="text-xs text-amber-900 leading-relaxed">
                    Envie o comprovativo para que a sua encomenda seja validada e enviada de imediato.
                  </p>

                  {selectedOrder.paymentMethod === 'orange_money' && (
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

                  {selectedOrder.paymentMethod === 'transfer' && (
                    <div className="p-3 bg-white rounded-xl border border-amber-200 text-xs">
                      <span className="text-slate-500">IBAN / Conta Bancária:</span>
                      <div className="flex items-center justify-between font-mono font-bold text-slate-800 text-xs mt-0.5">
                        <span className="truncate">{settings?.paymentConfig?.iban || "PT50 0000 0000 0000 0000 0000 0"}</span>
                        <button
                          onClick={() => copyText(settings?.paymentConfig?.iban || "PT50 0000 0000 0000 0000 0000 0")}
                          className="p-1 hover:bg-slate-100 rounded text-slate-500 flex-shrink-0"
                        >
                          <Copy size={14} />
                        </button>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => {
                      const msg = `Olá! Quero enviar o comprovativo do meu pedido #${selectedOrder._id.slice(-6).toUpperCase()}. O valor é ${formatPrice(selectedOrder.totalPrice)}.`;
                      const whatsappNumber = settings?.contactPhone?.replace(/\D/g, '') || "351900000000";
                      window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`, '_blank');
                    }}
                    className="w-full py-3 bg-[#25D366] hover:bg-[#20ba59] active:scale-95 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 transition-all text-xs sm:text-sm"
                  >
                    <MessageCircle size={18} />
                    Enviar Comprovativo pelo WhatsApp
                  </button>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 text-right">
              <button
                onClick={() => setModalVisible(false)}
                className="w-full sm:w-auto px-6 py-2.5 bg-slate-200 hover:bg-slate-300 active:scale-95 text-slate-800 font-bold rounded-xl text-xs sm:text-sm transition-all"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOrders;
