import React, { useState, useContext, useEffect } from "react";
import { 
    LayoutDashboard, Package, ShoppingBag, Users, Store, 
    Tag, Settings, User, LogOut, Menu, X, ChevronRight, Bell 
} from "lucide-react";
import { useNavigate, useLocation, Outlet, Link } from "react-router-dom";
import { AuthContext } from "../context/Authcontext";

const AdminLayout = ({ children }) => {
    const [mobileOpen, setMobileOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { logout, admin } = useContext(AuthContext);
    const [lastOrderWebId, setLastOrderWebId] = useState(null);

    // Polling de novos pedidos
    useEffect(() => {
        const checkNewOrders = async () => {
            try {
                const token = localStorage.getItem("adminToken");
                if (!token) return;

                const res = await fetch(`/api/orders?limit=1`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const data = await res.json();

                if (data && data.length > 0) {
                    const latestOrder = data[0];
                    const latestOrderId = latestOrder._id;

                    if (lastOrderWebId && latestOrderId !== lastOrderWebId) {
                        try {
                            const audio = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg");
                            audio.play().catch(() => {});
                        } catch (e) {}
                    }
                    setLastOrderWebId(latestOrderId);
                }
            } catch (err) {
                console.error("Polling error:", err);
            }
        };

        checkNewOrders();
        const interval = setInterval(checkNewOrders, 30000);
        return () => clearInterval(interval);
    }, [lastOrderWebId]);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const navItems = [
        { key: "dashboard", icon: <LayoutDashboard size={18} />, label: "Dashboard Geral", path: "/admin/dashboard" },
        { key: "products", icon: <Package size={18} />, label: "Gestão de Produtos", path: "/admin/products" },
        { key: "orders", icon: <ShoppingBag size={18} />, label: "Pedidos & Envios", path: "/admin/orders" },
        { key: "clients", icon: <Users size={18} />, label: "Clientes Registados", path: "/admin/clients" },
        { key: "vendors", icon: <Store size={18} />, label: "Lojas Parceiras", path: "/admin/vendors" },
        { key: "marketing", icon: <Tag size={18} />, label: "Marketing & Cupões", path: "/admin/marketing" },
        { key: "settings", icon: <Settings size={18} />, label: "Definições da Loja", path: "/admin/settings" },
        { key: "profile", icon: <User size={18} />, label: "Equipa & Senha", path: "/admin/profile" },
    ];

    const isCurrent = (path) => location.pathname === path;

    const sidebarContent = (
        <div className="flex flex-col h-full bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 text-white select-none">
            {/* Header / Brand */}
            <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
                <Link to="/admin/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 group">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center font-black text-white text-base shadow-lg shadow-purple-600/30 group-hover:scale-105 transition-transform">
                        L
                    </div>
                    <div>
                        <span className="font-black text-sm tracking-tight text-white block">LumoBissau</span>
                        <span className="text-[10px] font-bold text-purple-400 uppercase tracking-widest block -mt-0.5">Admin Central</span>
                    </div>
                </Link>

                {/* Close button on mobile */}
                <button
                    onClick={() => setMobileOpen(false)}
                    className="md:hidden w-8 h-8 rounded-full bg-white/10 text-slate-300 flex items-center justify-center hover:bg-white/20 transition-colors"
                >
                    <X size={18} />
                </button>
            </div>

            {/* Navigation links */}
            <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto no-scrollbar">
                {navItems.map((item) => {
                    const active = isCurrent(item.path);
                    return (
                        <button
                            key={item.key}
                            onClick={() => {
                                navigate(item.path);
                                setMobileOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all text-left ${
                                active
                                    ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/25"
                                    : "text-slate-400 hover:text-white hover:bg-white/5"
                            }`}
                        >
                            <div className="flex items-center gap-3">
                                <span className={active ? "text-white" : "text-slate-400"}>
                                    {item.icon}
                                </span>
                                <span>{item.label}</span>
                            </div>
                            {active && <ChevronRight size={14} className="opacity-80" />}
                        </button>
                    );
                })}
            </nav>

            {/* User Profile & Logout footer */}
            <div className="p-3 border-t border-white/10 shrink-0 bg-black/20">
                <div className="flex items-center justify-between p-2 rounded-2xl bg-white/5">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-xs flex-shrink-0">
                            {admin?.name ? admin.name.charAt(0).toUpperCase() : "A"}
                        </div>
                        <div className="min-w-0">
                            <span className="text-xs font-bold text-white truncate block">{admin?.name || "Administrador"}</span>
                            <span className="text-[10px] text-slate-400 truncate block">Painel Master</span>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        title="Terminar Sessão"
                        className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-colors flex-shrink-0"
                    >
                        <LogOut size={16} />
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden w-full">
            
            {/* ── DESKTOP SIDEBAR: STRICTLY HIDDEN ON MOBILE (hidden md:flex) ── */}
            <aside className="hidden md:flex w-64 shrink-0 h-full flex-col shadow-2xl z-30">
                {sidebarContent}
            </aside>

            {/* ── MOBILE BACKDROP OVERLAY ── */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 md:hidden transition-opacity duration-300"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* ── MOBILE SLIDE-IN DRAWER (NEVER SQUEEZES SCREEN) ── */}
            <div
                className={`fixed inset-y-0 left-0 w-72 max-w-[85vw] z-50 md:hidden transform transition-transform duration-300 ease-out shadow-2xl ${
                    mobileOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                {sidebarContent}
            </div>

            {/* ── MAIN CONTENT AREA (Takes 100% width on mobile) ── */}
            <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden w-full">
                
                {/* Header bar */}
                <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 sm:px-6 shrink-0 shadow-xs z-10">
                    <div className="flex items-center gap-3">
                        {/* Hamburger button (visible on mobile only) */}
                        <button
                            onClick={() => setMobileOpen(true)}
                            className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-xl active:scale-95 transition-all"
                            aria-label="Abrir Menu de Navegação"
                        >
                            <Menu size={22} />
                        </button>

                        <div className="flex items-center gap-2">
                            <span className="text-xs sm:text-sm font-black text-slate-900 tracking-tight">
                                LumoBissau <span className="text-purple-600 font-bold">Admin</span>
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link
                            to="/"
                            target="_blank"
                            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all"
                        >
                            Ver Loja Online
                        </Link>

                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                        >
                            <LogOut size={15} />
                            <span className="hidden sm:inline">Sair</span>
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-3 sm:p-6 w-full max-w-full">
                    {children}
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
