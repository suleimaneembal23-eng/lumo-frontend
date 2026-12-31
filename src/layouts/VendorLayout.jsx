import React, { useState, useContext } from "react";
import { message } from "antd";
import {
    LayoutDashboard,
    Package,
    Tag,
    ShoppingBag,
    Settings,
    LogOut,
    Menu,
    X,
    User,
    Store
} from "lucide-react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/Authcontext";

const VendorLayout = ({ children }) => {
    const [mobileOpen, setMobileOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { logout, user } = useContext(AuthContext);

    const handleLogout = () => {
        logout();
        message.success("Logout realizado com sucesso");
        navigate("/login");
    };

    const getSelectedKey = () => {
        const path = location.pathname;
        if (path.includes("/vendor/dashboard/products")) return "products";
        if (path.includes("/vendor/dashboard/promotions")) return "promotions";
        if (path.includes("/vendor/dashboard/orders")) return "orders";
        if (path.includes("/vendor/dashboard/profile")) return "profile";
        return "dashboard";
    };

    const selectedKey = getSelectedKey();
    const vendorName = user?.vendorInfo?.storeName || user?.name || "Parceiro";

    const navItems = [
        { key: "dashboard", label: "Resumo", icon: <LayoutDashboard size={18} />, path: "/vendor/dashboard" },
        { key: "products", label: "Meus Produtos", icon: <Package size={18} />, path: "/vendor/dashboard/products" },
        { key: "promotions", label: "Promoções VIP", icon: <Tag size={18} />, path: "/vendor/dashboard/promotions" },
        { key: "orders", label: "Meus Pedidos", icon: <ShoppingBag size={18} />, path: "/vendor/dashboard/orders" },
        { key: "profile", label: "Configurações", icon: <Settings size={18} />, path: "/vendor/dashboard/profile" },
    ];

    const sidebarContent = (
        <div className="flex flex-col h-full bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-900 text-slate-300">
            {/* Header Sidebar */}
            <div
                onClick={() => { navigate("/vendor/dashboard"); setMobileOpen(false); }}
                className="p-5 border-b border-white/10 flex items-center gap-3 cursor-pointer"
            >
                <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-base shadow-sm">
                    P
                </div>
                <div className="min-w-0">
                    <h2 className="text-white font-bold text-sm tracking-tight truncate">{vendorName}</h2>
                    <span className="text-[10px] text-indigo-300 font-semibold uppercase tracking-wider block">Área do Parceiro</span>
                </div>
            </div>

            {/* Links de Navegação */}
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                    const isActive = selectedKey === item.key;
                    return (
                        <button
                            key={item.key}
                            onClick={() => {
                                navigate(item.path);
                                setMobileOpen(false);
                            }}
                            className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-all text-left ${
                                isActive
                                    ? "bg-indigo-600/30 text-indigo-200 border-l-3 border-indigo-400 font-bold"
                                    : "text-slate-400 hover:text-white hover:bg-white/5"
                            }`}
                        >
                            <span className={isActive ? "text-indigo-400" : "text-slate-400"}>{item.icon}</span>
                            <span>{item.label}</span>
                        </button>
                    );
                })}
            </nav>

            {/* Footer Sidebar */}
            <div className="p-4 border-t border-white/10 bg-black/20">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors"
                >
                    <LogOut size={16} /> Sair
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden">
            {/* SIDEBAR DESKTOP */}
            <aside className="hidden md:flex w-60 shrink-0 h-full flex-col shadow-xl z-20">
                {sidebarContent}
            </aside>

            {/* OVERLAY ESCURO MOBILE */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 md:hidden transition-opacity"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* DRAWER MOBILE */}
            <div
                className={`fixed inset-y-0 left-0 w-72 max-w-[85vw] z-50 md:hidden transform transition-transform duration-300 ease-out shadow-2xl ${
                    mobileOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                {sidebarContent}
            </div>

            {/* ÁREA PRINCIPAL */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Header Topo */}
                <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 sm:px-6 shrink-0 shadow-xs">
                    {/* Botão Menu Hambúrguer (Mobile) */}
                    <button
                        onClick={() => setMobileOpen(true)}
                        className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
                        aria-label="Abrir Menu"
                    >
                        <Menu size={20} />
                    </button>

                    <div className="text-xs sm:text-sm font-semibold text-slate-500">
                        Painel do Parceiro • <span className="text-slate-900 font-bold">{vendorName}</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                            <LogOut size={16} />
                            <span className="hidden sm:inline">Sair</span>
                        </button>
                    </div>
                </header>

                {/* Conteúdo da Página */}
                <main className="flex-1 overflow-y-auto p-3 sm:p-6">
                    {children}
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default VendorLayout;
