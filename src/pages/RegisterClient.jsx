import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, Gift, Copy, Check, AlertCircle, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { SettingsContext } from "../context/SettingsContext";

const RegisterClient = () => {
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { settings } = useContext(SettingsContext);

  const welcomeCode = settings?.welcomeCouponCode || "BEMVINDO10";
  const welcomeDiscount = settings?.welcomeCouponDiscount || 10;
  const siteName = settings?.siteName || "LumoBissau";

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirm: ""
  });
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
  };

  const onFinish = async (e) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirm) {
      setError("As senhas não coincidem.");
      return;
    }

    if (formData.password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          username: formData.username,
          email: formData.email,
          password: formData.password
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Erro ao registrar");
      }

      setModalVisible(true);
    } catch (err) {
      setError(err.message || "Erro ao registrar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleModalClose = () => {
    setModalVisible(false);
    navigate("/login");
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(welcomeCode);
    alert("Código copiado!");
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-3 sm:px-6 py-8 sm:py-12">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        
        {/* Header with Purple Gradient */}
        <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-800 px-6 sm:px-8 py-8 text-center text-white relative">
          <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mx-auto mb-3 border border-white/20">
            <User size={28} className="text-white" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Criar Conta</h2>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            Junte-se ao {siteName} e aproveite ofertas exclusivas
          </p>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8">
          <form onSubmit={onFinish} className="space-y-4">
            {error && (
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5 flex items-center gap-2.5 text-xs text-rose-700 font-medium">
                <AlertCircle className="text-rose-500 flex-shrink-0" size={18} />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Nome Completo
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <User className="text-slate-400" size={16} />
                </div>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Seu nome"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-purple-500 focus:bg-white outline-none text-xs sm:text-sm transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Nome de Utilizador
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <User className="text-slate-400" size={16} />
                </div>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Ex: joaosilva"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-purple-500 focus:bg-white outline-none text-xs sm:text-sm transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="text-slate-400" size={16} />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="seu@email.com"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-purple-500 focus:bg-white outline-none text-xs sm:text-sm transition-all"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Senha
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock className="text-slate-400" size={16} />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Mínimo 6 dígitos"
                    className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-purple-500 focus:bg-white outline-none text-xs sm:text-sm transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Confirmar Senha
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock className="text-slate-400" size={16} />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="confirm"
                    value={formData.confirm}
                    onChange={handleChange}
                    placeholder="Repita a senha"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-purple-500 focus:bg-white outline-none text-xs sm:text-sm transition-all"
                    required
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-purple-600/25 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70 mt-4 text-xs sm:text-sm"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  Registar Conta <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-xs sm:text-sm text-slate-500">
            Já tem uma conta criada?{' '}
            <Link to="/login" className="font-bold text-purple-600 hover:text-purple-700 underline">
              Fazer Login
            </Link>
          </div>
        </div>
      </div>

      {/* WELCOME COUPON MODAL */}
      {modalVisible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 sm:p-8 text-center relative shadow-2xl animate-scale-up">
            <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-purple-600 shadow-inner">
              <Gift size={32} />
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-1">Bem-vindo à Lumo!</h2>
            <p className="text-xs sm:text-sm text-slate-500 mb-5">
              Conta criada com sucesso! Aproveite este cupom exclusivo de boas-vindas para a sua primeira compra:
            </p>

            <div className="bg-purple-50 border-2 border-dashed border-purple-300 rounded-2xl p-4 mb-6 relative">
              <span className="text-[10px] font-bold text-purple-600 uppercase tracking-widest block mb-1">CUPOM DE DESCONTO</span>
              <div className="flex items-center justify-center gap-2">
                <span className="text-2xl font-black text-slate-900 font-mono tracking-wider">{welcomeCode}</span>
                <button
                  onClick={copyToClipboard}
                  className="p-1.5 hover:bg-purple-200 rounded-lg text-purple-700 transition-colors"
                  title="Copiar código"
                >
                  <Copy size={16} />
                </button>
              </div>
              <p className="text-xs text-purple-700 font-bold mt-1">{welcomeDiscount}% de Desconto Direto</p>
            </div>

            <button
              onClick={handleModalClose}
              className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-purple-600/25 active:scale-95 transition-all text-xs sm:text-sm"
            >
              Fazer Login e Comprar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegisterClient;
