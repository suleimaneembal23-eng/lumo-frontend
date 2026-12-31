import React, { useEffect, useState } from "react";
import { 
  Package, Search, Clock, CheckCircle, Truck, Home, XCircle, 
  Trash2, ChevronRight, X, AlertCircle, Phone, MapPin, User, ExternalLink 
} from "lucide-react";
import { useCurrency } from "../context/CurrencyContext";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const { formatPrice } = useCurrency();

  const token = localStorage.getItem("adminToken");

  const fetchOrders = async (currentFilter) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders?status=${currentFilter}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(Array.isArray(data) ? data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) : []);
      }
    } catch (err) {
      console.error("Erro ao buscar pedidos:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(filter);
  }, [filter]);

  const handleDelete = async (orderId) => {
    if (!window.confirm("Tem a certeza que deseja eliminar este pedido? Esta ação não pode ser desfeita.")) {
      return;
    }
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setOrders(prev => prev.filter(o => o._id !== orderId));
        if (selectedOrder && selectedOrder._id === orderId) {
          setModalVisible(false);
          setSelectedOrder(null);
        }
      } else {
        alert("Erro ao remover pedido.");
      }
    } catch (err) {
      console.error(err);
      alert("Erro ao remover pedido.");
    }
  };

  const handleStatusChange = async (orderId, shopId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ shopId, status: newStatus }),
      });
      if (res.ok) {
        const updated = await res.json();
        setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: newStatus } : o));
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder(prev => ({ ...prev, status: newStatus }));
        }
      } else {
        alert("Erro ao atualizar status");
      }
    } catch (err) {
      console.error(err);
      alert("Erro ao atualizar status");
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending": return { bg: "bg-amber-50 text-amber-700 border-amber-200", label: "Pendente" };
      case "confirmed": return { bg: "bg-blue-50 text-blue-700 border-blue-200", label: "Confirmado" };
      case "paid": return { bg: "bg-emerald-50 text-emerald-700 border-emerald-200", label: "Pago" };
      case "shipped": return { bg: "bg-purple-50 text-purple-700 border-purple-200", label: "Enviado" };
      case "delivered": return { bg: "bg-green-50 text-green-700 border-green-200", label: "Entregue" };
      case "cancelled": return { bg: "bg-rose-50 text-rose-700 border-rose-200", label: "Cancelado" };
      default: return { bg: "bg-slate-50 text-slate-700 border-slate-200", label: status };
    }
  };

  const filterTabs = [
    { id: "all", label: "Todos" },
    { id: "pending", label: "Pendentes" },
    { id: "confirmed", label: "Confirmados" },
    { id: "paid", label: "Pagos" },
    { id: "shipped", label: "Enviados" },
    { id: "delivered", label: "Entregues" },
    { id: "cancelled", label: "Cancelados" },
  ];

  const filteredOrders = orders.filter(o => {
    if (!search) return true;
    const term = search.toLowerCase();
    const idMatch = o._id?.toLowerCase().includes(term);
    const clientName = (o.user?.name || o.clientName || "").toLowerCase().includes(term);
    return idMatch || clientName;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Package className="text-purple-600" size={28} />
            Gestão de Pedidos
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Visualize, filtre e altere o estado de entrega e pagamento das encomendas
          </p>
        </div>
        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl self-start sm:self-auto">
          {filteredOrders.length} {filteredOrders.length === 1 ? 'pedido' : 'pedidos'}
        </span>
      </div>

      {/* Filter Tabs & Search */}
      <div className="space-y-3">
        {/* Horizontal filter pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                filter === tab.id
                  ? "bg-purple-600 text-white shadow-md shadow-purple-600/20"
                  : "bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Pesquisar por ID do pedido ou cliente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-purple-500 text-xs sm:text-sm transition-all"
          />
        </div>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">A carregar pedidos...</span>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-slate-100 shadow-sm max-w-md mx-auto">
          <Package size={36} className="text-slate-300 mx-auto mb-2" />
          <h3 className="font-bold text-slate-800 text-sm mb-1">Nenhum pedido encontrado</h3>
          <p className="text-xs text-slate-400">Não há encomendas que correspondam ao filtro selecionado.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const status = getStatusBadge(order.status);
            const orderCode = order._id?.slice(-6).toUpperCase() || "N/A";
            const dateStr = new Date(order.createdAt).toLocaleDateString("pt-PT", {
              day: "2-digit",
              month: "short",
              hour: "2-digit",
              minute: "2-digit"
            });

            return (
              <div
                key={order._id}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all space-y-3"
              >
                <div className="flex items-center justify-between gap-2 border-b border-slate-50 pb-2.5">
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono font-bold text-slate-400">#{orderCode}</span>
                    <h3 className="font-bold text-slate-900 text-sm truncate">
                      {order.user?.name || order.shippingAddress?.fullName || "Cliente"}
                    </h3>
                    <span className="text-[11px] text-slate-400 block">{dateStr}</span>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm sm:text-base font-black text-purple-600">
                      {formatPrice(order.totalPrice)}
                    </div>
                    <span className="text-[11px] text-slate-400 block">
                      {order.items?.length || 0} {order.items?.length === 1 ? 'item' : 'itens'}
                    </span>
                  </div>
                </div>

                {/* Status Switcher & Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 hidden sm:inline">Status:</span>
                    <select
                      value={order.status}
                      disabled={updatingId === order._id}
                      onChange={(e) => handleStatusChange(order._id, order.shopId, e.target.value)}
                      className={`text-xs font-bold px-3 py-1.5 rounded-xl border outline-none cursor-pointer transition-all ${status.bg}`}
                    >
                      <option value="pending">Pendente</option>
                      <option value="confirmed">Confirmado</option>
                      <option value="paid">Pago</option>
                      <option value="shipped">Enviado</option>
                      <option value="delivered">Entregue</option>
                      <option value="cancelled">Cancelado</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedOrder(order);
                        setModalVisible(true);
                      }}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-purple-50 hover:text-purple-600 text-slate-700 text-xs font-bold rounded-xl transition-all flex items-center gap-1 active:scale-95"
                    >
                      Ver Detalhes <ChevronRight size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(order._id)}
                      title="Eliminar pedido"
                      className="p-1.5 bg-slate-100 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-xl transition-all active:scale-95"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Details Modal */}
      {modalVisible && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full sm:max-w-2xl max-h-[90vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up">
            
            {/* Modal Header */}
            <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="font-black text-slate-900 text-base sm:text-lg">
                  Pedido #{selectedOrder._id?.slice(-6).toUpperCase()}
                </h3>
                <p className="text-xs text-slate-500">
                  {new Date(selectedOrder.createdAt).toLocaleString("pt-PT")}
                </p>
              </div>
              <button
                onClick={() => setModalVisible(false)}
                className="w-8 h-8 rounded-full bg-slate-200/80 text-slate-600 flex items-center justify-center hover:bg-slate-300"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-xs sm:text-sm">
              {/* Customer info */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Cliente & Contacto</span>
                <p className="font-bold text-slate-800">{selectedOrder.user?.name || "Cliente não registado"}</p>
                <p className="text-slate-600">{selectedOrder.user?.email || selectedOrder.shippingAddress?.email}</p>
                <p className="text-slate-600 flex items-center gap-1.5 pt-1">
                  <Phone size={14} className="text-purple-600" />
                  {selectedOrder.shippingAddress?.phone || selectedOrder.user?.phone || "Sem telefone"}
                </p>
              </div>

              {/* Items */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Artigos Encomendados</span>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="w-12 h-12 rounded-lg bg-white overflow-hidden flex-shrink-0 border border-slate-200/50">
                        <img
                          src={item.image || item.productId?.image || "/placeholder.png"}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-900 truncate">{item.name}</p>
                        <p className="text-[11px] text-slate-400">Tam: {item.size || item.selectedSize || "N/A"} &bull; Qtd: {item.quantity}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className="font-bold text-slate-800">{formatPrice(item.price)}</span>
                        <span className="block text-[10px] text-slate-400">Total: {formatPrice(item.price * item.quantity)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery and payment */}
              <div className="p-4 rounded-2xl bg-purple-50/40 border border-purple-100 space-y-1.5">
                <div className="flex justify-between text-slate-600">
                  <span>Morada:</span>
                  <span className="font-medium text-slate-800 text-right">
                    {selectedOrder.shippingAddress?.line1}, {selectedOrder.shippingAddress?.city}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Método de Pagamento:</span>
                  <span className="font-bold text-purple-700 uppercase">{selectedOrder.paymentMethod || "Pendente"}</span>
                </div>
                <div className="flex justify-between font-black text-slate-900 text-base pt-2 border-t border-purple-200/50">
                  <span>Valor Total:</span>
                  <span className="text-purple-600">{formatPrice(selectedOrder.totalPrice)}</span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => handleDelete(selectedOrder._id)}
                className="px-4 py-2 bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-bold rounded-xl active:scale-95 transition-all flex items-center gap-1.5"
              >
                <Trash2 size={14} /> Eliminar Pedido
              </button>
              <button
                onClick={() => setModalVisible(false)}
                className="px-6 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl active:scale-95 transition-all"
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

export default AdminOrders;
