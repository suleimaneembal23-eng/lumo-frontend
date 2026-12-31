import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, LogIn, AlertCircle, Eye, EyeOff, ShieldAlert } from 'lucide-react';

import { AuthContext } from "../context/Authcontext";
import { SettingsContext } from "../context/SettingsContext";

const Login = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { loginUser, loginAdmin } = useContext(AuthContext);
  const { settings } = useContext(SettingsContext);

  const [formData, setFormData] = useState({ login: "", password: "" });
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.login || !formData.password) {
      setError("Preencha todos os campos.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch("/api/auth/login", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.login.trim(), password: formData.password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Falha no login');
      }

      const data = await response.json();
      const { token, name, email, role, userId, vendorInfo } = data;

      if (role === "admin") {
        loginAdmin({ id: userId, name, email, token, role });
        localStorage.setItem("adminToken", token);
        localStorage.setItem("token", token);
        navigate("/admin/dashboard");
      } else if (role === "vendor") {
        loginUser({ id: userId, name, email, token, role, vendorInfo });
        localStorage.setItem("userToken", token);
        localStorage.setItem("token", token);
        navigate("/vendor/dashboard");
      } else {
        loginUser({ id: userId, name, email, token, role });
        localStorage.setItem("userToken", token);
        localStorage.setItem("token", token);
        navigate("/");
      }

    } catch (err) {
      console.error(err);
      if (err.message && (err.message.includes('bloqueada') || err.message.includes('blocked') || err.message.includes('suspensa'))) {
        setError('ACCOUNT_BLOCKED');
      } else {
        setError(err.message || "Erro ao fazer login. Verifique suas credenciais.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
        
        {/* Header do Cartão */}
        <div className="bg-gradient-to-br from-slate-950 via-purple-950 to-indigo-950 px-8 py-8 text-center text-white relative">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 mx-auto flex items-center justify-center font-black text-xl mb-3 shadow-md">
            L
          </div>
          <h2 className="text-2xl font-black">Bem-vindo à LumoBissau</h2>
          <p className="text-purple-200 text-xs sm:text-sm mt-1">Inicie sessão para continuar</p>
        </div>

        <div className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error === 'ACCOUNT_BLOCKED' ? (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl">
                <div className="flex items-start gap-3">
                  <ShieldAlert className="text-rose-600 shrink-0 mt-0.5" size={24} />
                  <div>
                    <h3 className="text-sm font-bold">Conta Bloqueada</h3>
                    <p className="text-xs text-rose-700 mt-1 leading-relaxed">
                      Sua conta foi suspensa temporariamente. Por favor contacte o suporte LumoBissau para desbloqueio.
                    </p>
                  </div>
                </div>
              </div>
            ) : error && (
              <div className="bg-rose-50 border border-rose-200 p-3.5 rounded-xl flex items-center gap-2.5 text-rose-700 text-xs font-semibold">
                <AlertCircle size={16} className="shrink-0 text-rose-500" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                E-mail ou Utilizador
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text"
                  name="login"
                  value={formData.login}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none transition-all"
                  placeholder="exemplo@email.com"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                Palavra-passe
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-10 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none transition-all"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <div className="flex justify-end mt-1.5">
                <Link to="/forgot-password" className="text-xs font-semibold text-purple-600 hover:text-purple-700">
                  Esqueceu a palavra-passe?
                </Link>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-purple-200 flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
              ) : (
                <>
                  <LogIn size={18} /> Iniciar Sessão
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-500 font-medium">
            Não tem uma conta?{' '}
            <Link to="/register" className="font-bold text-purple-600 hover:text-purple-700 ml-1">
              Criar conta grátis
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
