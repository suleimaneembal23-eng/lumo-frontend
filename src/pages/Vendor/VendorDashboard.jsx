import React, { useEffect, useState, useContext } from 'react';
import { 
    Wallet, ShoppingBag, Shirt, TrendingUp, ArrowRight, Package, 
    Clock, CheckCircle, Truck, AlertCircle 
} from 'lucide-react';
import { AuthContext } from '../../context/Authcontext';
import { Link } from 'react-router-dom';

const VendorDashboard = () => {
    const { user } = useContext(AuthContext);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalSales: 0,
        totalOrders: 0,
        totalProducts: 0,
        recentOrders: []
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // 1. Meus Produtos
                const resProducts = await fetch("/api/products/vendor", {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                const products = await resProducts.json();

                // 2. Minhas Vendas
                const resOrders = await fetch("/api/orders/vendor", {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                const orders = await resOrders.json();

                // 3. Saldo Real Líquido
                let totalEarnings = 0;
                let mySalesCount = 0;

                if (Array.isArray(orders)) {
                    orders.forEach(order => {
                        if (order.items) {
                            order.items.forEach(item => {
                                if (item.vendorNet) {
                                    totalEarnings += item.vendorNet;
                                }
                            });
                        }
                    });
                    mySalesCount = orders.length;
                }

                setStats({
                    totalSales: totalEarnings,
                    totalOrders: mySalesCount,
                    totalProducts: Array.isArray(products) ? products.length : 0,
                    recentOrders: Array.isArray(orders) ? orders.slice(0, 5) : []
                });

            } catch (error) {
                console.error("Error loading stats:", error);
            } finally {
                setLoading(false);
            }
        };

        if (user && user.token) fetchStats();
    }, [user]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">A carregar métricas da loja...</span>
            </div>
        );
    }

    const firstName = user?.name ? user.name.split(' ')[0] : 'Parceiro';
    const storeName = user?.vendorInfo?.storeName || 'Loja Parceira';

    return (
        <div className="space-y-6 pb-12">
            {/* Header */}
            <div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    Olá, {firstName}! 👋
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Painel de controlo da loja parceira <strong>{storeName}</strong>
                </p>
            </div>

            {/* Stat Cards: 1 full-width on mobile or 2x2 grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6">
                {/* Saldo Líquido */}
                <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-3xl p-5 sm:p-6 shadow-lg shadow-emerald-600/20 flex flex-col justify-between relative overflow-hidden">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">
                            Saldo Líquido Disponível
                        </span>
                        <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
                            <Wallet size={20} />
                        </div>
                    </div>
                    <div>
                        <div className="text-2xl sm:text-3xl font-black tracking-tight">
                            {Math.round(stats.totalSales).toLocaleString('de-DE')}
                            <span className="text-xs font-bold ml-1.5 opacity-90">FCFA</span>
                        </div>
                        <span className="inline-block mt-2 px-2.5 py-1 bg-white/20 rounded-xl text-[11px] font-semibold text-emerald-100">
                            {user?.vendorInfo?.subscription?.isActive ? "Assinatura Ativa (0% taxa)" : "Taxa Padrão de Marketplace"}
                        </span>
                    </div>
                </div>

                {/* Pedidos Recebidos */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Pedidos Recebidos
                        </span>
                        <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                            <ShoppingBag size={20} />
                        </div>
                    </div>
                    <div>
                        <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                            {stats.totalOrders}
                        </div>
                        <Link to="/vendor/dashboard/orders" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 mt-2">
                            Ver encomendas <ArrowRight size={13} />
                        </Link>
                    </div>
                </div>

                {/* Produtos Ativos */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            Produtos no Catálogo
                        </span>
                        <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
                            <Shirt size={20} />
                        </div>
                    </div>
                    <div>
                        <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                            {stats.totalProducts}
                        </div>
                        <Link to="/vendor/dashboard/products" className="text-xs font-bold text-purple-600 hover:text-purple-700 inline-flex items-center gap-1 mt-2">
                            Gerir produtos <ArrowRight size={13} />
                        </Link>
                    </div>
                </div>
            </div>

            {/* Pedidos Recentes */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                        Encomendas Recentes
                    </h2>
                    <Link
                        to="/vendor/dashboard/orders"
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-700"
                    >
                        Ver Todas
                    </Link>
                </div>

                {stats.recentOrders.length === 0 ? (
                    <div className="text-center py-10 text-slate-400 text-xs">
                        <Package size={32} className="mx-auto mb-2 text-slate-300" />
                        Ainda não tem pedidos registados na sua loja.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {stats.recentOrders.map((order) => {
                            const orderCode = order._id?.slice(-6).toUpperCase() || "N/A";
                            const dateStr = new Date(order.createdAt).toLocaleDateString("pt-PT");
                            return (
                                <div
                                    key={order._id}
                                    className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm"
                                >
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono font-bold text-slate-400">#{orderCode}</span>
                                            <span className="font-bold text-slate-800">
                                                {order.shippingAddress?.fullName || "Cliente"}
                                            </span>
                                        </div>
                                        <span className="text-[11px] text-slate-400 block mt-0.5">{dateStr}</span>

                                        {/* Items preview */}
                                        <div className="mt-2 text-xs text-slate-600 space-y-1">
                                            {order.items?.map((item, idx) => (
                                                <div key={idx} className="flex items-center gap-1.5">
                                                    <span className="font-bold text-slate-800">{item.quantity}x</span>
                                                    <span className="truncate max-w-xs">{item.name}</span>
                                                    {item.vendorNet && (
                                                        <span className="text-emerald-600 font-bold ml-1">
                                                            (+{Math.round(item.vendorNet).toLocaleString('de-DE')} FCFA)
                                                        </span>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between sm:flex-col sm:items-end gap-1 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/50">
                                        <span className="font-black text-slate-900 text-sm">
                                            {order.totalPrice ? `${Math.round(order.totalPrice).toLocaleString('de-DE')} FCFA` : ''}
                                        </span>
                                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                            order.status === 'delivered' ? 'bg-emerald-50 text-emerald-700' : order.status === 'shipped' ? 'bg-indigo-50 text-indigo-700' : 'bg-amber-50 text-amber-700'
                                        }`}>
                                            {order.status || 'Pendente'}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default VendorDashboard;
