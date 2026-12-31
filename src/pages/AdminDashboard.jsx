import React, { useEffect, useState } from "react";
import { 
  TrendingUp, ShoppingBag, Shirt, Users, ArrowUpRight, ArrowDownRight, 
  Calendar, RefreshCw, AlertCircle 
} from "lucide-react";
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis, Tooltip, 
  CartesianGrid, ResponsiveContainer 
} from "recharts";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const token = localStorage.getItem("adminToken");

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(false);
      const res = await fetch(`/api/admin/dashboard-stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      } else {
        setError(true);
      }
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchStats();
    } else {
      setLoading(false);
      setError(true);
    }
  }, [token]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-80 gap-3">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">A carregar métricas...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-white rounded-3xl p-8 max-w-md mx-auto text-center border border-slate-100 shadow-sm my-10">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
          <AlertCircle size={28} />
        </div>
        <h3 className="font-black text-slate-900 text-lg mb-1">Não foi possível carregar o dashboard</h3>
        <p className="text-xs text-slate-500 mb-6">Verifique a sua sessão ou tente recarregar.</p>
        <button
          onClick={fetchStats}
          className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-purple-600/20 active:scale-95 inline-flex items-center gap-2"
        >
          <RefreshCw size={14} /> Tentar Novamente
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Dashboard Geral</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Visão consolidada do desempenho da loja e do marketplace</p>
        </div>
        <button
          onClick={fetchStats}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all active:scale-95"
        >
          <RefreshCw size={14} /> Atualizar
        </button>
      </div>

      {/* 2x2 on Mobile, 4 columns on Desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        {/* Receita */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-100 shadow-sm flex flex-col justify-between relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Receita Total</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <TrendingUp size={18} />
            </div>
          </div>
          <div>
            <div className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
              {typeof stats.totalRevenue === 'number' ? Math.round(stats.totalRevenue).toLocaleString('de-DE') : stats.totalRevenue}
              <span className="text-xs font-bold text-purple-600 ml-1">FCFA</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              Faturação total
            </p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-600 to-indigo-600" />
        </div>

        {/* Pedidos */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-100 shadow-sm flex flex-col justify-between relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Pedidos</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShoppingBag size={18} />
            </div>
          </div>
          <div>
            <div className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
              {stats.totalOrders}
            </div>
            <p className="text-[11px] text-emerald-600 font-bold mt-1">
              Total de encomendas
            </p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
        </div>

        {/* Produtos */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-100 shadow-sm flex flex-col justify-between relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Produtos</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Shirt size={18} />
            </div>
          </div>
          <div>
            <div className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
              {stats.totalProducts}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Artigos no catálogo
            </p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
        </div>

        {/* Clientes */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-100 shadow-sm flex flex-col justify-between relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Clientes</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users size={18} />
            </div>
          </div>
          <div>
            <div className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
              {stats.totalUsers}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Contas registadas
            </p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-purple-500" />
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Area Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-black text-slate-900 text-sm sm:text-base">Desempenho de Vendas (30 Dias)</h3>
              <p className="text-xs text-slate-400">Evolução diária da faturação</p>
            </div>
          </div>
          <div className="h-64 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.revenueLast30Days || []}>
                <defs>
                  <linearGradient id="purpleGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 15px rgba(0,0,0,0.08)', fontSize: 12 }}
                  formatter={(val) => [`${Math.round(val).toLocaleString('de-DE')} FCFA`, 'Receita']}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#7c3aed"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#purpleGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Orders Line Chart */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-black text-slate-900 text-sm sm:text-base">Volume de Pedidos</h3>
              <p className="text-xs text-slate-400">Total diário de transações</p>
            </div>
          </div>
          <div className="h-64 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.ordersLast30Days || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 15px rgba(0,0,0,0.08)', fontSize: 12 }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#10b981" }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monthly Sales Table */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm">
        <h3 className="font-black text-slate-900 text-sm sm:text-base mb-4 flex items-center gap-2">
          <Calendar size={18} className="text-purple-600" /> Histórico de Vendas Mensais
        </h3>

        {stats.monthlyRevenue && stats.monthlyRevenue.length > 0 ? (
          <div className="overflow-x-auto no-scrollbar -mx-5 sm:mx-0">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4 font-bold">Mês</th>
                  <th className="py-3 px-4 text-right font-bold">Pedidos</th>
                  <th className="py-3 px-4 text-right font-bold">Faturação</th>
                  <th className="py-3 px-4 text-right font-bold">Média / Pedido</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {stats.monthlyRevenue.map((month, index) => {
                  const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
                  const monthLabel = `${monthNames[month._id.month - 1]} ${month._id.year}`;
                  const avg = month.orders > 0 ? month.revenue / month.orders : 0;

                  return (
                    <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-800">{monthLabel}</td>
                      <td className="py-3 px-4 text-right text-slate-600 font-medium">{month.orders}</td>
                      <td className="py-3 px-4 text-right font-black text-purple-600">{Math.round(month.revenue).toLocaleString('de-DE')} FCFA</td>
                      <td className="py-3 px-4 text-right text-slate-500">{Math.round(avg).toLocaleString('de-DE')} FCFA</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-slate-400 text-xs">
            Nenhum histórico mensal disponível.
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
