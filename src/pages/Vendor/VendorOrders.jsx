import React, { useEffect, useState, useContext } from 'react';
import { 
    ShoppingBag, Search, Clock, CheckCircle, Truck, Home, 
    XCircle, Phone, MapPin, Copy, Package, AlertCircle 
} from 'lucide-react';
import { AuthContext } from '../../context/Authcontext';

const VendorOrders = () => {
    const { user } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [updatingKey, setUpdatingKey] = useState(null);

    const handleStatusUpdate = async (orderId, itemId, newStatus) => {
        setUpdatingKey(`${orderId}-${itemId}`);
        try {
            const res = await fetch(`/api/orders/vendor/${orderId}/item/${itemId}/status`, {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${user.token}` 
                },
                body: JSON.stringify({ status: newStatus })
            });
            if (res.ok) {
                const updatedOrders = orders.map(o => {
                    if (o._id === orderId) {
                        const updatedItems = o.items.map(it => it._id === itemId ? { ...it, status: newStatus } : it);
                        return { ...o, items: updatedItems };
                    }
                    return o;
                });
                setOrders(updatedOrders);
            } else {
                const err = await res.json();
                alert(err.message || 'Erro ao atualizar status.');
            }
        } catch (error) {
            alert('Falha na comunicação.');
        } finally {
            setUpdatingKey(null);
        }
    };

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await fetch("/api/orders/vendor", {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                const data = await res.json();
                if (Array.isArray(data)) {
                    setOrders(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
                }
            } catch (error) {
                console.error("Erro ao carregar lista de encomendas:", error);
            } finally {
                setLoading(false);
            }
        };

        if (user && user.token) {
            fetchOrders();
        }
    }, [user]);

    const copyText = (txt) => {
        navigator.clipboard.writeText(txt);
        alert("Copiado!");
    };

    const filteredOrders = orders.filter(o => {
        if (!search) return true;
        const term = search.toLowerCase();
        const idMatch = o._id?.toLowerCase().includes(term);
        const nameMatch = (o.userId?.name || o.shippingAddress?.fullName || "").toLowerCase().includes(term);
        return idMatch || nameMatch;
    });

    return (
        <div className="space-y-6 pb-12">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                        <ShoppingBag className="text-indigo-600" size={28} />
                        Encomendas da Loja
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        Gerencie a preparação e envio das encomendas dos seus clientes
                    </p>
                </div>
                <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl self-start sm:self-auto">
                    {filteredOrders.length} {filteredOrders.length === 1 ? 'encomenda' : 'encomendas'}
                </span>
            </div>

            {/* Search */}
            <div className="relative">
                <Search size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
                <input
                    type="text"
                    placeholder="Pesquisar por ID do pedido ou cliente..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-xs sm:text-sm transition-all"
                />
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">A carregar pedidos...</span>
                </div>
            ) : filteredOrders.length === 0 ? (
                <div className="bg-white rounded-3xl p-10 text-center border border-slate-100 shadow-sm max-w-md mx-auto">
                    <Package size={36} className="text-slate-300 mx-auto mb-2" />
                    <h3 className="font-bold text-slate-800 text-sm mb-1">Nenhuma encomenda encontrada</h3>
                    <p className="text-xs text-slate-400">Assim que um cliente encomendar artigos da sua loja, eles aparecerão aqui.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredOrders.map((order) => {
                        const orderCode = order._id?.slice(-8).toUpperCase() || "N/A";
                        const dateStr = new Date(order.createdAt).toLocaleDateString("pt-PT", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit"
                        });
                        const address = order.shippingAddress;
                        const clientName = order.userId?.name || address?.fullName || "Cliente";

                        return (
                            <div
                                key={order._id}
                                className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-100 shadow-sm space-y-4"
                            >
                                {/* Top bar */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => copyText(order._id)}
                                            className="font-mono text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all"
                                            title="Clique para copiar"
                                        >
                                            #{orderCode} <Copy size={12} />
                                        </button>
                                        <span className="text-xs text-slate-400">{dateStr}</span>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-xs font-bold text-slate-700">
                                            Total: {order.totalPrice ? `${Math.round(order.totalPrice).toLocaleString('de-DE')} FCFA` : ''}
                                        </span>
                                    </div>
                                </div>

                                {/* Customer Info */}
                                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-600 space-y-1">
                                    <div className="font-bold text-slate-900 text-sm">{clientName}</div>
                                    {address && (
                                        <div className="flex items-center gap-1.5 text-slate-500">
                                            <MapPin size={13} className="text-indigo-600 flex-shrink-0" />
                                            <span>{address.address || address.line1}, {address.city}</span>
                                        </div>
                                    )}
                                    {order.userId?.phone && (
                                        <div className="flex items-center gap-1.5 text-slate-500 pt-0.5">
                                            <Phone size={13} className="text-indigo-600 flex-shrink-0" />
                                            <span>{order.userId.phone}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Items that belong to this vendor */}
                                <div className="space-y-3">
                                    <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                        Artigos da Sua Loja
                                    </h4>
                                    {order.items?.map((item) => {
                                        const isUpdating = updatingKey === `${order._id}-${item._id}`;
                                        return (
                                            <div
                                                key={item._id}
                                                className="p-3.5 rounded-2xl bg-white border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 overflow-hidden flex-shrink-0">
                                                        <img
                                                            src={item.image || "/placeholder.png"}
                                                            alt={item.name}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-slate-900 text-sm truncate">{item.name}</p>
                                                        <div className="flex items-center gap-2 text-slate-500 mt-0.5">
                                                            <span>Qtd: <strong>{item.quantity}</strong></span>
                                                            <span>&bull;</span>
                                                            <span>Tam: <strong>{item.size || item.selectedSize || "N/A"}</strong></span>
                                                        </div>
                                                        {item.vendorNet && (
                                                            <span className="text-emerald-600 font-bold block mt-0.5">
                                                                Ganho Líquido: {Math.round(item.vendorNet).toLocaleString('de-DE')} FCFA
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Item Status Changer */}
                                                <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                                                    <span className="text-slate-400 text-[11px]">Estado:</span>
                                                    <select
                                                        value={item.status || 'pending'}
                                                        disabled={isUpdating}
                                                        onChange={(e) => handleStatusUpdate(order._id, item._id, e.target.value)}
                                                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-50 border border-slate-200 outline-none focus:border-indigo-500 cursor-pointer"
                                                    >
                                                        <option value="pending">Pendente</option>
                                                        <option value="confirmed">Confirmado</option>
                                                        <option value="shipped">Enviado</option>
                                                        <option value="delivered">Entregue</option>
                                                        <option value="cancelled">Cancelado</option>
                                                    </select>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default VendorOrders;
