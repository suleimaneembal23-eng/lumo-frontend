import React, { useContext, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  ShoppingBag, User, LogOut, Menu, X, Home, 
  LogIn, UserPlus, Package, Shield, Store, Search, ChevronRight 
} from 'lucide-react';
import { AuthContext } from '../context/Authcontext';
import { CartContext } from '../context/CartContext';
import { SettingsContext } from '../context/SettingsContext';
import SearchBar from './SearchBar';
import { useCurrency } from '../context/CurrencyContext';

const ModernHeader = () => {
  const { user, admin, logout } = useContext(AuthContext);
  const { cartCount } = useContext(CartContext);
  const { settings } = useContext(SettingsContext);
  const { currency, setCurrency, currencies } = useCurrency();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const currentUser = user || admin;

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-xs">
        <div className="container mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">

          {/* LOGO area */}
          <div
            onClick={() => { navigate('/'); closeMenu(); }}
            className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 transition-opacity shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-700 via-purple-600 to-indigo-500 flex items-center justify-center text-white font-black text-lg shadow-sm">
              L
            </div>
            <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-900">
              Lumo<span className="text-purple-600">Bissau</span>
            </span>
          </div>

          {/* DESKTOP NAVIGATION */}
          <nav className="hidden lg:flex items-center gap-6 shrink-0">
            <button
              onClick={() => navigate('/')}
              className={`text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                location.pathname === '/' ? 'text-purple-600' : 'text-slate-600 hover:text-purple-600'
              }`}
            >
              <Home size={16} />
              Início
            </button>

            <button
              onClick={() => navigate('/products')}
              className={`text-sm font-semibold transition-colors ${
                location.pathname === '/products' ? 'text-purple-600' : 'text-slate-600 hover:text-purple-600'
              }`}
            >
              Catálogo
            </button>

            <button
              onClick={() => navigate('/track-order')}
              className={`text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                location.pathname === '/track-order' ? 'text-purple-600' : 'text-slate-600 hover:text-purple-600'
              }`}
            >
              <Package size={16} />
              Rastrear
            </button>
          </nav>

          {/* SEARCH BAR (Desktop) */}
          <div className="hidden md:block flex-grow max-w-sm mx-2">
            <SearchBar />
          </div>

          {/* ACTIONS RIGHT */}
          <div className="flex items-center gap-1 sm:gap-3 shrink-0">

            {/* Mobile Search Toggle */}
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="md:hidden p-2 text-slate-600 hover:text-purple-600 hover:bg-slate-100 rounded-xl transition-colors"
              aria-label="Pesquisar"
            >
              <Search size={20} />
            </button>

            {/* Moeda (Desktop) */}
            <div className="hidden lg:flex items-center text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1.5 rounded-lg">
              <span>{currency === 'XOF' ? 'FCFA' : currency}</span>
            </div>

            {/* CARRINHO */}
            <button
              onClick={() => { navigate('/cart'); closeMenu(); }}
              className="relative p-2 sm:p-2.5 text-slate-700 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-colors active:scale-95"
              aria-label="Carrinho"
            >
              <ShoppingBag size={21} />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 h-5 min-w-[20px] px-1 bg-rose-500 text-white text-[10px] font-black flex items-center justify-center rounded-full border-2 border-white shadow-xs">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>

            {/* USER (Desktop) */}
            {currentUser ? (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  onClick={() => {
                    if (admin) navigate('/admin/dashboard');
                    else if (user?.role === 'vendor') navigate('/vendor/dashboard');
                    else navigate('/client/dashboard');
                  }}
                  className="flex items-center gap-2 pl-1.5 pr-3 py-1 bg-slate-50 hover:bg-purple-50 border border-slate-200 rounded-xl transition-all"
                >
                  <div className="w-7 h-7 bg-purple-600 text-white rounded-lg flex items-center justify-center font-bold text-xs">
                    {currentUser.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs font-bold text-slate-700 max-w-[90px] truncate">
                    {currentUser.name?.split(' ')[0]}
                  </span>
                </button>
                <button
                  onClick={handleLogout}
                  title="Sair"
                  className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  onClick={() => navigate('/login')}
                  className="px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:text-purple-600 transition-colors"
                >
                  Entrar
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="px-3.5 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-purple-600 transition-all shadow-xs"
                >
                  Registar
                </button>
              </div>
            )}

            {/* BOTÃO MENU HAMBÚRGUER (Mobile) */}
            <button
              className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-xl transition-colors ml-0.5"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Abrir Menu"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>

        {/* MOBILE SEARCH DROPDOWN */}
        {isSearchOpen && (
          <div className="md:hidden px-4 pb-3 pt-1 border-t border-slate-100 bg-white animate-fadeIn">
            <SearchBar onSearchSubmit={() => setIsSearchOpen(false)} />
          </div>
        )}
      </header>

      {/* OVERLAY ESCURO DO MENU MOBILE */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 lg:hidden transition-opacity"
          onClick={closeMenu}
        />
      )}

      {/* DRAWER / GAVETA SLIDE-OVER LATERAL (MOBILE) */}
      <div
        className={`fixed top-0 right-0 h-full w-[290px] max-w-[85vw] bg-white z-50 shadow-2xl flex flex-col transform transition-transform duration-300 ease-out lg:hidden ${
          isMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center font-bold text-sm">
              L
            </div>
            <span className="font-bold text-slate-900 text-base">LumoBissau</span>
          </div>
          <button
            onClick={closeMenu}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* User Card if logged in */}
        {currentUser ? (
          <div className="p-4 bg-purple-50/70 border-b border-purple-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-700 to-indigo-500 text-white flex items-center justify-center font-bold text-base shadow-xs">
                {currentUser.name?.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900 truncate">{currentUser.name}</p>
                <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
              </div>
            </div>
          </div>
        ) : null}

        {/* Links Navigation */}
        <div className="flex-1 overflow-y-auto p-4 space-y-1">
          <button
            onClick={() => { navigate('/'); closeMenu(); }}
            className={`w-full flex items-center justify-between p-3 rounded-xl text-sm font-semibold transition-colors ${
              location.pathname === '/' ? 'bg-purple-50 text-purple-700' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className="flex items-center gap-3">
              <Home size={18} className="text-purple-600" /> Início
            </span>
            <ChevronRight size={16} className="text-slate-300" />
          </button>

          <button
            onClick={() => { navigate('/products'); closeMenu(); }}
            className={`w-full flex items-center justify-between p-3 rounded-xl text-sm font-semibold transition-colors ${
              location.pathname === '/products' ? 'bg-purple-50 text-purple-700' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className="flex items-center gap-3">
              <ShoppingBag size={18} className="text-purple-600" /> Catálogo Completo
            </span>
            <ChevronRight size={16} className="text-slate-300" />
          </button>

          <button
            onClick={() => { navigate('/cart'); closeMenu(); }}
            className="w-full flex items-center justify-between p-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <span className="flex items-center gap-3">
              <ShoppingBag size={18} className="text-purple-600" /> Meu Carrinho
            </span>
            {cartCount > 0 && (
              <span className="px-2 py-0.5 text-xs font-bold bg-rose-500 text-white rounded-full">
                {cartCount}
              </span>
            )}
          </button>

          <button
            onClick={() => { navigate('/track-order'); closeMenu(); }}
            className="w-full flex items-center justify-between p-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <span className="flex items-center gap-3">
              <Package size={18} className="text-purple-600" /> Rastrear Pedido
            </span>
            <ChevronRight size={16} className="text-slate-300" />
          </button>

          {/* ÁREAS ESPECÍFICAS DE USUÁRIO */}
          <div className="pt-2 pb-1">
            <div className="border-t border-slate-100 my-2" />
          </div>

          {admin && (
            <button
              onClick={() => { navigate('/admin/dashboard'); closeMenu(); }}
              className="w-full flex items-center justify-between p-3 rounded-xl text-sm font-bold bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-xs"
            >
              <span className="flex items-center gap-3">
                <Shield size={18} className="text-purple-400" /> Painel de Admin
              </span>
              <ChevronRight size={16} className="text-slate-400" />
            </button>
          )}

          {user?.role === 'vendor' && (
            <button
              onClick={() => { navigate('/vendor/dashboard'); closeMenu(); }}
              className="w-full flex items-center justify-between p-3 rounded-xl text-sm font-bold bg-indigo-900 text-white hover:bg-indigo-800 transition-colors shadow-xs"
            >
              <span className="flex items-center gap-3">
                <Store size={18} className="text-indigo-400" /> Painel Parceiro
              </span>
              <ChevronRight size={16} className="text-slate-400" />
            </button>
          )}

          {user && !admin && (
            <button
              onClick={() => { navigate('/client/dashboard'); closeMenu(); }}
              className="w-full flex items-center justify-between p-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <span className="flex items-center gap-3">
                <User size={18} className="text-purple-600" /> Minha Conta
              </span>
              <ChevronRight size={16} className="text-slate-300" />
            </button>
          )}
        </div>

        {/* Drawer Footer com Login / Logout */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 space-y-2">
          {currentUser ? (
            <button
              onClick={handleLogout}
              className="w-full py-2.5 px-4 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 shadow-xs"
            >
              <LogOut size={16} /> Terminar Sessão
            </button>
          ) : (
            <div className="space-y-2">
              <button
                onClick={() => { navigate('/login'); closeMenu(); }}
                className="w-full py-2.5 px-4 bg-purple-600 text-white font-bold text-sm rounded-xl hover:bg-purple-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <LogIn size={16} /> Entrar na Conta
              </button>
              <button
                onClick={() => { navigate('/register'); closeMenu(); }}
                className="w-full py-2.5 px-4 bg-white border border-slate-200 text-slate-800 font-bold text-sm rounded-xl hover:bg-slate-100 transition-colors flex items-center justify-center gap-2 shadow-xs"
              >
                <UserPlus size={16} /> Criar Nova Conta
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ModernHeader;
