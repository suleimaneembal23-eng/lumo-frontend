import React, { useEffect, useState, useContext, useCallback } from "react";
import {
  ShoppingBag, Heart, User, LogOut, Package, ArrowRight,
  Clock, CheckCircle, Truck, XCircle, Eye, Lock, Copy, Check, Sparkles
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { message } from "antd";

import { AuthContext } from "../../context/Authcontext";
import { SettingsContext } from "../../context/SettingsContext";
import ProductCard from "../../components/ProductCard";
import { useCurrency } from "../../context/CurrencyContext";

const ClientDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout: contextLogout, user: authUser } = useContext(AuthContext || {});
  const { settings } = useContext(SettingsContext);
  const { formatPrice } = useCurrency();

  const [activeTab, setActiveTab] = useState("home");
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadingFavs, setLoadingFavs] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [promoBanner, setPromoBanner] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
    addressLine1: "",
    city: "",
    country: "Guiné-Bissau"
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const token = localStorage.getItem("userToken") || localStorage.getItem("token") || "";

  const fetchProfile = useCallback(async (id) => {
    try {
      let res = await fetch(`/api/clients/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) res = await fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } });

      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setProfileData({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          addressLine1: data.address?.line1 || "",
          city: data.address?.city || "",
          country: data.address?.country || "Guiné-Bissau"
        });
      }
    } catch (err) { console.error("Erro ao buscar perfil:", err); }
  }, [token]);

  const fetchOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch(`/api/orders/user`, { headers: { Authorization: `Bearer ${token}` } });
      let data = res.ok ? await res.json() : [];
      if (Array.isArray(data)) {
        data = data.map(o => {
          if (!o.items && o.shopOrders) {
            o.items = o.shopOrders.reduce((acc, shopOrder) => acc.concat(shopOrder.items || []), []);
          }
          o.items = o.items || [];
          return o;
        });
      }
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Erro ao buscar pedidos:", err);
      setOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  }, [token]);

  const fetchFavorites = useCallback(async () => {
    setLoadingFavs(true);
    try {
      const res = await fetch(`/api/favorites`, { headers: { Authorization: `Bearer ${token}` } });
      setFavorites(res.ok ? await res.json() : []);
    } catch (err) {
      console.error("Erro ao buscar favoritos:", err);
      setFavorites([]);
    } finally {
      setLoadingFavs(false);
    }
  }, [token]);

  const fetchPromotions = useCallback(async () => {
    try {
      const res = await fetch("/api/marketing/promotions");
      if (res.ok) {
        const allPromos = await res.json();
        const activePromos = allPromos.filter(p => p.active && !p.isNewUserCoupon);
        const bestPromo = activePromos.find(p => p.isDailyDeal) || activePromos[0];
        setPromoBanner(bestPromo);
      }
    } catch (err) {
      console.error("Erro ao buscar promoções:", err);
    }
  }, []);

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem("user")) || authUser || null;
    if (u?.id || u?._id) fetchProfile(u.id || u._id);
    fetchOrders();
    fetchFavorites();
    fetchPromotions();
  }, [authUser, fetchProfile, fetchOrders, fetchFavorites, fetchPromotions]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const id = JSON.parse(localStorage.getItem("user"))?.id || JSON.parse(localStorage.getItem("user"))?._id || profile?._id || profile?.id;
      if (!id) throw new Error("ID do utilizador não encontrado");

      const body = {
        name: profileData.name,
        email: profileData.email,
        phone: profileData.phone,
        addressLine1: profileData.addressLine1,
        city: profileData.city,
        country: profileData.country
      };
      const res = await fetch(`/api/clients/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error("Erro ao atualizar perfil");

      const updated = await res.json();
      setProfile(updated);
      const stored = JSON.parse(localStorage.getItem("user")) || {};
      localStorage.setItem("user", JSON.stringify({ ...stored, name: updated.name || stored.name }));

      message.success("Perfil atualizado com sucesso!");
    } catch (err) {
      console.error(err);
      message.error(err.message || "Erro ao atualizar perfil");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return message.error("As palavras-passe não coincidem.");
    }
    if (passwordData.newPassword.length < 6) {
      return message.error("A palavra-passe deve ter pelo menos 6 caracteres.");
    }
    setLoadingPassword(true);
    try {
      const id = authUser?.id || authUser?._id || profile?._id;
      if (!id) throw new Error("Utilizador não identificado.");

      const res = await fetch(`/api/clients/${id}/change-password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Erro ao alterar palavra-passe");
      }

      message.success("Palavra-passe alterada com sucesso!");
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      message.error(err.message);
    } finally {
      setLoadingPassword(false);
    }
  };

  const handleLogout = () => {
    contextLogout();
    navigate("/");
  };

  const userName = profile?.name || authUser?.name || "Cliente";

  const getStatusBadge = (status) => {
    switch (status) {
      case "paid":
        return <span className="px-2.5 py-1 text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full flex items-center gap-1"><CheckCircle size={12} /> Pago</span>;
      case "shipped":
        return <span className="px-2.5 py-1 text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 rounded-full flex items-center gap-1"><Truck size={12} /> Enviado</span>;
      case "cancelled":
        return <span className="px-2.5 py-1 text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 rounded-full flex items-center gap-1"><XCircle size={12} /> Cancelado</span>;
      default:
        return <span className="px-2.5 py-1 text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 rounded-full flex items-center gap-1"><Clock size={12} /> Pendente</span>;
    }
  };

  return (
    <div className="min-h-screen pb-20 pt-2 sm:pt-6">
      <div className="container mx-auto px-3 sm:px-4 max-w-5xl">

        {/* HEADER DO CLIENTE */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-100 shadow-xs mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-700 to-indigo-500 text-white flex items-center justify-center font-black text-lg shadow-sm">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">
                Olá, {userName.split(" ")[0]}! 👋
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">{profile?.email || authUser?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("/")}
              className="px-4 py-2 bg-slate-900 hover:bg-purple-600 text-white font-bold text-xs rounded-xl transition-all shadow-xs"
            >
              Ir à Loja
            </button>
            <button
              onClick={handleLogout}
              className="px-3 py-2 bg-rose-50 text-rose-600 hover:bg-rose-100 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
            >
              <LogOut size={14} /> Sair
            </button>
          </div>
        </div>

        {/* NAVEGAÇÃO POR TABS MOBILE-FIRST (SWIPEABLE) */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-6 -mx-3 px-3 sm:mx-0 sm:px-0">
          {[
            { key: "home", label: "Visão Geral", icon: ShoppingBag },
            { key: "orders", label: `Pedidos (${orders.length})`, icon: Package },
            { key: "favorites", label: `Favoritos (${favorites.length})`, icon: Heart },
            { key: "profile", label: "Minha Conta", icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`shrink-0 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all active:scale-95 ${
                  isActive
                    ? "bg-purple-600 text-white shadow-sm shadow-purple-200"
                    : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"
                }`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 1. VISÃO GERAL */}
        {activeTab === "home" && (
          <div className="space-y-6 animate-fade-in">
            {/* Banner de Promoção / Cupom */}
            {promoBanner && (
              <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white p-5 sm:p-7 rounded-2xl sm:rounded-3xl shadow-lg relative overflow-hidden">
                <div className="relative z-10 max-w-xl">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-yellow-400 text-slate-950 font-black text-[10px] uppercase rounded-full mb-3">
                    <Sparkles size={12} /> {promoBanner.isDailyDeal ? "Oferta do Dia" : "Cupom Exclusivo"}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black mb-1">{promoBanner.title}</h3>
                  <p className="text-xs sm:text-sm text-purple-200 mb-4">{promoBanner.description}</p>
                  
                  {promoBanner.code && (
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1.5 bg-white/10 rounded-xl font-mono font-bold text-xs border border-white/20">
                        {promoBanner.code}
                      </span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(promoBanner.code);
                          setCopiedCode(true);
                          setTimeout(() => setCopiedCode(false), 2000);
                        }}
                        className="px-3 py-1.5 bg-white text-purple-900 font-bold text-xs rounded-xl hover:bg-purple-50 transition-colors flex items-center gap-1 shadow-xs"
                      >
                        {copiedCode ? <Check size={12} /> : <Copy size={12} />}
                        {copiedCode ? "Copiado!" : "Copiar"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Estatísticas Rápidas em Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-100 shadow-xs">
                <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Total Pedidos
                </span>
                <span className="text-xl sm:text-2xl font-black text-slate-900">{orders.length}</span>
              </div>

              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-100 shadow-xs">
                <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Favoritos Salvos
                </span>
                <span className="text-xl sm:text-2xl font-black text-purple-600">{favorites.length}</span>
              </div>

              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-100 shadow-xs col-span-2 sm:col-span-1">
                <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Estado da Conta
                </span>
                <span className="text-xs sm:text-sm font-bold text-emerald-600 flex items-center gap-1 mt-1">
                  <CheckCircle size={16} /> Ativa & Verificada
                </span>
              </div>
            </div>

            {/* Últimos Pedidos */}
            <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-100 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">Últimas Encomendas</h3>
                <button
                  onClick={() => setActiveTab("orders")}
                  className="text-xs font-bold text-purple-600 hover:text-purple-700 flex items-center gap-1"
                >
                  Ver todas <ArrowRight size={14} />
                </button>
              </div>

              {orders.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">Nenhuma encomenda realizada ainda.</p>
              ) : (
                <div className="space-y-3">
                  {orders.slice(0, 3).map((order) => (
                    <div
                      key={order._id}
                      onClick={() => setSelectedOrder(order)}
                      className="p-3 sm:p-4 rounded-xl border border-slate-100 hover:border-purple-200 hover:bg-purple-50/20 transition-all cursor-pointer flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono font-bold text-xs text-slate-900">
                            #{order._id?.slice(-6).toUpperCase()}
                          </span>
                          {getStatusBadge(order.status)}
                        </div>
                        <span className="text-[11px] text-slate-400 block">
                          {new Date(order.createdAt).toLocaleDateString("pt-PT")} • {order.items?.length || 0} itens
                        </span>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-black text-slate-900 text-xs sm:text-sm block">
                          {formatPrice(order.totalPrice || order.total || 0)}
                        </span>
                        <span className="text-[10px] text-purple-600 font-bold hover:underline inline-flex items-center gap-0.5">
                          Ver detalhes <Eye size={10} />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. MEUS PEDIDOS */}
        {activeTab === "orders" && (
          <div className="space-y-4 animate-fade-in">
            {loadingOrders ? (
              <div className="py-16 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-purple-600 border-t-transparent mx-auto mb-2"></div>
                <p className="text-xs text-slate-400">A carregar encomendas...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-slate-100 shadow-xs">
                <Package size={40} className="text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">Sem pedidos ainda</h3>
                <p className="text-xs text-slate-400 mt-1 mb-4">A tua lista de encomendas está vazia.</p>
                <button
                  onClick={() => navigate("/")}
                  className="px-5 py-2.5 bg-purple-600 text-white font-bold text-xs rounded-xl shadow-xs"
                >
                  Começar a Comprar
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div
                    key={order._id}
                    onClick={() => setSelectedOrder(order)}
                    className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-100 shadow-xs hover:border-purple-200 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="font-mono font-bold text-xs sm:text-sm text-slate-900">
                          ID: #{order._id?.slice(-8).toUpperCase()}
                        </span>
                        {getStatusBadge(order.status)}
                      </div>
                      <p className="text-xs text-slate-400">
                        Data: {new Date(order.createdAt).toLocaleString("pt-PT")}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      <div>
                        <span className="text-[10px] text-slate-400 block sm:text-right">Total</span>
                        <span className="font-black text-slate-900 text-sm sm:text-base">
                          {formatPrice(order.totalPrice || order.total || 0)}
                        </span>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); setSelectedOrder(order); }}
                        className="px-3.5 py-2 bg-slate-50 hover:bg-purple-50 text-purple-700 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
                      >
                        <Eye size={14} /> Detalhes
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 3. FAVORITOS */}
        {activeTab === "favorites" && (
          <div className="animate-fade-in">
            {loadingFavs ? (
              <div className="py-16 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-purple-600 border-t-transparent mx-auto mb-2"></div>
                <p className="text-xs text-slate-400">A carregar favoritos...</p>
              </div>
            ) : favorites.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-slate-100 shadow-xs">
                <Heart size={40} className="text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">Sem favoritos salvos</h3>
                <p className="text-xs text-slate-400 mt-1 mb-4">Guarda os teus produtos preferidos para mais tarde.</p>
                <button
                  onClick={() => navigate("/products")}
                  className="px-5 py-2.5 bg-purple-600 text-white font-bold text-xs rounded-xl shadow-xs"
                >
                  Explorar Catálogo
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {favorites.map((product) => (
                  <ProductCard key={product._id} product={product} formatPrice={formatPrice} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* 4. MINHA CONTA / PERFIL */}
        {activeTab === "profile" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
            {/* Dados Pessoais */}
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-xs">
              <h3 className="font-black text-slate-900 text-sm sm:text-base mb-4 flex items-center gap-2">
                <User size={18} className="text-purple-600" />
                Dados Pessoais & Morada
              </h3>

              <form onSubmit={handleSaveProfile} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nome Completo</label>
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:border-purple-600 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">E-mail</label>
                  <input
                    type="email"
                    value={profileData.email}
                    disabled
                    className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-500 cursor-not-allowed outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Telefone</label>
                  <input
                    type="tel"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:border-purple-600 outline-none"
                    placeholder="+245 9XXXXXXX"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Morada de Entrega</label>
                  <input
                    type="text"
                    value={profileData.addressLine1}
                    onChange={(e) => setProfileData({ ...profileData, addressLine1: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:border-purple-600 outline-none"
                    placeholder="Rua, Bairro, Casa"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Cidade</label>
                    <input
                      type="text"
                      value={profileData.city}
                      onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:border-purple-600 outline-none"
                      placeholder="Bissau"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">País</label>
                    <input
                      type="text"
                      value="Guiné-Bissau"
                      readOnly
                      className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-500 cursor-not-allowed outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full mt-3 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-md shadow-purple-200 transition-all active:scale-95 disabled:opacity-50"
                >
                  {savingProfile ? "A guardar..." : "Guardar Alterações"}
                </button>
              </form>
            </div>

            {/* Alterar Palavra-passe */}
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-xs">
              <h3 className="font-black text-slate-900 text-sm sm:text-base mb-4 flex items-center gap-2">
                <Lock size={18} className="text-purple-600" />
                Segurança & Palavra-passe
              </h3>

              <form onSubmit={handlePasswordChange} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Palavra-passe Atual</label>
                  <input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:border-purple-600 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nova Palavra-passe</label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:border-purple-600 outline-none"
                    required
                    placeholder="Mínimo 6 caracteres"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Confirmar Nova Senha</label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:border-purple-600 outline-none"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loadingPassword}
                  className="w-full mt-3 py-3 bg-slate-900 hover:bg-purple-600 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-95 disabled:opacity-50"
                >
                  {loadingPassword ? "A atualizar..." : "Atualizar Palavra-passe"}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL DETALHE DA ENCOMENDA (Mobile & Desktop) */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl animate-fade-in space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-black text-slate-900 text-base">
                    Pedido #{selectedOrder._id?.slice(-8).toUpperCase()}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {new Date(selectedOrder.createdAt).toLocaleString("pt-PT")}
                  </p>
                </div>
                {getStatusBadge(selectedOrder.status)}
              </div>

              {/* Itens */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-slate-700 uppercase">Itens Encomendados</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedOrder.items?.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-2 bg-slate-50 rounded-xl text-xs">
                      {item.image && (
                        <img src={item.image} alt="" className="w-10 h-10 object-contain rounded-lg bg-white p-0.5" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-slate-800 truncate">{item.name || "Artigo"}</p>
                        <p className="text-[10px] text-slate-400">
                          Qtd: {item.quantity} {item.size ? `• Tam: ${item.size}` : ""}
                        </p>
                      </div>
                      <span className="font-bold text-slate-900">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Morada */}
              {selectedOrder.shippingAddress && (
                <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
                  <p className="font-bold text-slate-800">Morada de Entrega:</p>
                  <p className="text-slate-600">{selectedOrder.shippingAddress.line1}, {selectedOrder.shippingAddress.city}</p>
                  <p className="text-slate-500">Tel: {selectedOrder.shippingAddress.phone}</p>
                </div>
              )}

              {/* Totais */}
              <div className="border-t border-slate-100 pt-3 space-y-1 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span>{formatPrice(selectedOrder.itemsPrice || selectedOrder.totalPrice || 0)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Envio</span>
                  <span>{selectedOrder.shippingPrice ? formatPrice(selectedOrder.shippingPrice) : "Grátis"}</span>
                </div>
                <div className="border-t border-slate-100 pt-2 flex justify-between items-baseline font-black text-sm text-slate-900">
                  <span>Total Pago</span>
                  <span className="text-purple-700 text-base">{formatPrice(selectedOrder.totalPrice || 0)}</span>
                </div>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="w-full py-3 bg-slate-900 text-white font-bold text-xs rounded-xl shadow-xs"
              >
                Fechar
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default ClientDashboard;
